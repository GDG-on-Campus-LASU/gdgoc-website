"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "../lib/admin-session";
import { driveImportInput, galleryAlbumInput, galleryPhotoInput, imageProblem, recordId, type GalleryResult } from "../lib/content-input";
import { contentStore } from "../lib/content-store";
import { downloadDriveImage, driveFolder, listDriveImages, listSharedImages, previewKey, type DriveImage } from "../lib/drive";
import { GALLERY_PHOTOS } from "../lib/gallery-store";

type Database = NonNullable<ReturnType<typeof contentStore>>;
const unavailable = { ok: false, code: "unavailable" } as const;
const notFound = { ok: false, code: "not_found" } as const;
const invalidId = { ok: false, code: "invalid", fieldErrors: { id: "Choose a valid gallery record." } } as const;

async function galleryAdmin() {
  const access = await requireAdmin();
  if (access !== "approved") return { ok: false, code: access } as const;
  const db = contentStore();
  return db ? { ok: true, db } as const : unavailable;
}

function recordFromForm(form: FormData) {
  const [id, ...extra] = form.getAll("id");
  return recordId(id) && !extra.length ? id : null;
}

function galleryChanged(albumId?: string): GalleryResult {
  revalidatePath("/admin");
  revalidatePath("/gallery");
  if (albumId) revalidatePath(`/gallery/${albumId}`);
  return { ok: true };
}

async function removeObject(db: Database, key: string) {
  const { error } = await db.storage.from(GALLERY_PHOTOS).remove([key, previewKey(key)].filter((path) => path !== null));
  if (error) console.warn("Private gallery photo cleanup failed.");
}

/** Finds the album with this name, or creates it. An album stays hidden until it has a photo. */
export async function openGalleryAlbum(form: FormData): Promise<{ ok: true; id: string } | Exclude<GalleryResult, { ok: true }>> {
  const admin = await galleryAdmin();
  if (!admin.ok) return admin;
  const input = galleryAlbumInput(form);
  if (!input.ok) return { ok: false, code: "invalid", fieldErrors: input.fieldErrors };
  const albums = await admin.db.from("gallery_albums").select("id,title");
  if (albums.error) return unavailable;
  const same = albums.data.find(({ title }) => title.trim().toLowerCase() === input.value.title.toLowerCase());
  if (same) return { ok: true, id: same.id };
  const created = await admin.db.from("gallery_albums").insert(input.value).select("id").single();
  return created.error ? unavailable : { ok: true, id: created.data.id };
}

export async function publishGalleryPhoto(_: GalleryResult | null, form: FormData): Promise<GalleryResult> {
  const admin = await galleryAdmin();
  if (!admin.ok) return admin;
  const input = await galleryPhotoInput(form);
  if (!input.ok) return { ok: false, code: "invalid", fieldErrors: input.fieldErrors };
  const { albumId, altText, photo } = input.value;
  const { db } = admin;
  const album = await db.from("gallery_albums").select("id").eq("id", albumId).maybeSingle();
  if (album.error) return unavailable;
  if (!album.data) return notFound;

  // The same photo always gets the same key, so choosing it again never adds a second copy.
  const key = `upload/${albumId}/${createHash("sha256").update(new Uint8Array(await photo.arrayBuffer())).digest("hex")}`;
  const small = form.get("small");
  const [uploaded] = await Promise.all([
    db.storage.from(GALLERY_PHOTOS).upload(key, photo, { contentType: photo.type, upsert: true }),
    small instanceof File ? savePreview(db, small, key) : null,
  ]);
  if (uploaded.error) return unavailable;
  const { error } = await db.from("gallery_photos").insert({ album_id: albumId, storage_key: key, alt_text: altText });
  if (error && error.code !== "23505") {
    if (error.code === "23503") await removeObject(db, key);
    else console.warn("Could not confirm gallery publication. Check private storage references.");
    return error.code === "23503" ? notFound : unavailable;
  }
  return galleryChanged(albumId);
}

type DriveImport = { ok: true; added: number; left: number; failed: number; tried: string[] } | Exclude<GalleryResult, { ok: true }>;
const DRIVE_BATCH = 6;
// Album lists load at most 1,000 rows, so photos past that could not be found and deleted in /admin.
const ALBUM_LIMIT = 1000;

/* @info - Best effort: without a preview the grid falls back to the full photo. */
async function savePreview(db: Database, preview: File | null, storageKey: string) {
  const path = previewKey(storageKey);
  if (!path || !preview || await imageProblem(preview)) return;
  const { error } = await db.storage.from(GALLERY_PHOTOS).upload(path, preview, { contentType: preview.type, upsert: true });
  if (error) console.warn("Gallery preview could not be saved.");
}

async function copyDriveImage(db: Database, image: DriveImage, albumId: string, storageKey: string, altText: string) {
  for (const size of [1600, 1000]) {
    const photo = await downloadDriveImage(image, size);
    const problem = photo ? await imageProblem(photo) : "format";
    if (problem === "too-large") continue;
    if (!photo || problem) return "failed";
    // The key repeats for the same photo and album, so a retry replaces a half-finished copy instead of adding another.
    const [uploaded] = await Promise.all([
      db.storage.from(GALLERY_PHOTOS).upload(storageKey, photo, { contentType: photo.type, upsert: true }),
      downloadDriveImage(image, 480).then((preview) => savePreview(db, preview, storageKey)),
    ]);
    if (uploaded.error) return "unavailable";
    const { error } = await db.from("gallery_photos").insert({ album_id: albumId, storage_key: storageKey, alt_text: altText });
    if (!error) return "added";
    if (error.code === "23505") return "present";
    if (error.code !== "23503") return "unavailable";
    await removeObject(db, storageKey);
    return "not_found";
  }
  return "failed";
}

/* @info - Copies the next few photos the album does not have yet. The form repeats the call until none are left. */
export async function importDrivePhotos(form: FormData): Promise<DriveImport> {
  const admin = await galleryAdmin();
  if (!admin.ok) return admin;
  const { db } = admin;
  const folderProblem = (folder: string) => ({ ok: false, code: "invalid", fieldErrors: { folder } }) as const;
  const input = driveImportInput(form);
  if (!input.ok) return { ok: false, code: "invalid", fieldErrors: input.fieldErrors };
  const { skip } = input.value;
  const folder = driveFolder(input.value.folder);
  if (!folder) return folderProblem("Paste the link to a Google Drive folder, not a single photo.");
  const key = process.env.GOOGLE_DRIVE_API_KEY;

  const [album, saved, drive] = await Promise.all([
    db.from("gallery_albums").select("id,title").eq("id", input.value.albumId).maybeSingle(),
    db.from("gallery_photos").select("storage_key", { count: "exact" }).eq("album_id", input.value.albumId),
    key ? listDriveImages(folder, key) : listSharedImages(folder),
  ]);
  if (album.error || saved.error) return unavailable;
  if (!album.data) return notFound;
  if (drive.status === "too-many") return folderProblem("This folder has more than 1,000 photos. Split it into smaller folders.");
  if (drive.status === "unavailable") return folderProblem("Google Drive didn’t respond as expected. Try again in a few minutes.");
  if (drive.status === "refused") return folderProblem("Google refused the request. If this keeps happening, ask your site maintainer to check the Google API key.");
  if (drive.status === "not-shared") return folderProblem("Couldn’t open this folder. Share it as “Anyone with the link”, then try again.");
  if (!drive.images.length) return folderProblem("No photos found directly in this folder. Photos inside other folders aren’t included.");

  const { id: albumId, title } = album.data;
  const total = saved.count ?? saved.data.length;
  const storageKey = (image: DriveImage) => `drive/${albumId}/${image.id}`;
  const done = new Set(saved.data.map((photo) => photo.storage_key));
  const waiting = drive.images.filter((image) => !done.has(storageKey(image)) && !skip.includes(image.id));
  if (waiting.length && total + waiting.length > ALBUM_LIMIT) return folderProblem("An album can hold up to 1,000 photos. Import this folder into a new album.");
  const batch = waiting.slice(0, DRIVE_BATCH);
  const results = await Promise.all(batch.map((image, index) =>
    copyDriveImage(db, image, albumId, storageKey(image), `${title}, photo ${total + index + 1}`)));
  galleryChanged(albumId);
  if (results.includes("not_found")) return notFound;
  if (batch.length && results.every((result) => result === "unavailable")) return unavailable;
  return {
    ok: true,
    added: results.filter((result) => result === "added").length,
    left: waiting.length - batch.length,
    failed: results.filter((result) => result === "failed" || result === "unavailable").length,
    tried: batch.map(({ id }) => id),
  };
}

export async function removeGalleryPhoto(_: GalleryResult | null, form: FormData): Promise<GalleryResult> {
  const admin = await galleryAdmin();
  if (!admin.ok) return admin;
  const id = recordFromForm(form);
  if (!id) return invalidId;
  const { data, error } = await admin.db.from("gallery_photos").delete().eq("id", id).select("album_id,storage_key").maybeSingle();
  if (error) return unavailable;
  if (!data) return notFound;
  await removeObject(admin.db, data.storage_key);
  return galleryChanged(data.album_id);
}

export async function deleteGalleryAlbum(_: GalleryResult | null, form: FormData): Promise<GalleryResult> {
  const admin = await galleryAdmin();
  if (!admin.ok) return admin;
  const id = recordFromForm(form);
  if (!id) return invalidId;
  const { data, error } = await admin.db.from("gallery_albums").delete().eq("id", id).select("id").maybeSingle();
  if (error?.code === "23503" && error.message.includes("gallery_photos_album_fkey")) return { ok: false, code: "not_empty" };
  if (error) return unavailable;
  return data ? galleryChanged(id) : notFound;
}
