"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "../lib/admin-session";
import { galleryAlbumInput, galleryPhotoInput, recordId, type GalleryResult } from "../lib/content-input";
import { contentStore } from "../lib/content-store";
import { GALLERY_PHOTOS } from "../lib/gallery-store";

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

async function removeObject(db: NonNullable<ReturnType<typeof contentStore>>, key: string) {
  const { error } = await db.storage.from(GALLERY_PHOTOS).remove([key]);
  if (error) console.warn("Private gallery photo cleanup failed.");
}

export async function createGalleryAlbum(_: GalleryResult | null, form: FormData): Promise<GalleryResult> {
  const admin = await galleryAdmin();
  if (!admin.ok) return admin;
  const input = galleryAlbumInput(form);
  if (!input.ok) return { ok: false, code: "invalid", fieldErrors: input.fieldErrors };
  const result = await admin.db.from("gallery_albums").insert(input.value);
  return result.error ? unavailable : galleryChanged();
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

  const key = randomUUID();
  const uploaded = await db.storage.from(GALLERY_PHOTOS).upload(key, photo, { contentType: photo.type });
  if (uploaded.error) return unavailable;
  const { error } = await db.from("gallery_photos").insert({ album_id: albumId, storage_key: key, alt_text: altText });
  if (error) {
    if (error.code === "23503") await removeObject(db, key);
    else console.warn("Could not confirm gallery publication. Check private storage references.");
    return error.code === "23503" ? notFound : unavailable;
  }
  return galleryChanged(albumId);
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
