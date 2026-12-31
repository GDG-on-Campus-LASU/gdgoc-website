import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { registerHooks } from "node:module";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { driveFolder } from "../app/lib/drive.ts";

assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(new URL(process.env.SUPABASE_URL).hostname), "SUPABASE_URL must be local");
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l5cAAAAASUVORK5CYII=", "base64");
const link = "https://drive.google.com/drive/folders/exampleFolder123?usp=sharing";
let access = "approved";
let drive = { status: 200, files: [] };
let requests = [];
globalThis[Symbol.for("drive import test")] = { requireAdmin: async () => access, contentStore: () => db, GALLERY_PHOTOS: "gallery-photos", revalidatePath: () => {} };
process.env.GOOGLE_DRIVE_API_KEY = "example-key";

const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    if (url.pathname.includes("broken-example")) return Response.json({ message: "Example storage failure" }, { status: 500 });
    return realFetch(input, init);
  }
  requests.push({ url, headers: new Headers(init?.headers), redirect: init?.redirect });
  if (url.hostname === "www.googleapis.com") return Response.json({ files: drive.files, nextPageToken: drive.next }, { status: drive.status });
  if (url.pathname.includes("huge") && url.href.endsWith("=s1600")) return new Response(new Uint8Array(2 * 1024 * 1024 + 1), { headers: { "content-type": "image/png" } });
  if (url.pathname.includes("race") && url.href.endsWith("=s480")) return new Response(null, { status: 500 });
  if (url.pathname.includes("page")) return new Response("<html>", { headers: { "content-type": "image/png" } });
  return new Response(png, { headers: { "content-type": "image/png" } });
};

const hook = registerHooks({ resolve(specifier, context, next) {
  const names = { "../lib/admin-session": "requireAdmin", "../lib/content-store": "contentStore", "../lib/gallery-store": "GALLERY_PHOTOS", "next/cache": "revalidatePath" }[specifier];
  if (names) return { url: `data:text/javascript,export const { ${names} } = globalThis[Symbol.for("drive import test")]`, shortCircuit: true };
  return next(["../lib/content-input", "../lib/drive"].includes(specifier) ? `${specifier}.ts` : specifier, context);
} });
const { importDrivePhotos, removeGalleryPhoto } = await import("../app/admin/gallery-actions.ts");
hook.deregister();

const image = (id) => ({ id, thumbnailLink: `https://lh3.googleusercontent.com/drive-storage/${id}=s220` });
function form(albumId, folder = link, skip = []) {
  const data = new FormData();
  data.set("albumId", albumId);
  data.set("folder", folder);
  for (const id of skip) data.append("skip", id);
  return data;
}
async function photos(albumId) {
  const { data, error } = await db.from("gallery_photos").select("id,storage_key,alt_text").eq("album_id", albumId).order("storage_key");
  assert.ok(!error);
  return data;
}

test("only Google Drive folder links are accepted", () => {
  const id = "exampleFolder123";
  assert.deepEqual(driveFolder(link), { id, resourceKey: null });
  assert.deepEqual(driveFolder(` https://drive.google.com/drive/u/1/folders/${id}?resourcekey=0-abc_D `), { id, resourceKey: "0-abc_D" });
  assert.deepEqual(driveFolder(`https://drive.google.com/open?id=${id}`), { id, resourceKey: null });
  for (const bad of ["", "nonsense", `http://drive.google.com/drive/folders/${id}`, `https://drive.google.com.example.com/drive/folders/${id}`,
    `https://example.com/drive/folders/${id}`, `https://drive.google.com/file/d/${id}/view`, "https://drive.google.com/open?id=x'%20or%20'1"]) assert.equal(driveFolder(bad), null, bad);
});

test("an approved admin copies a shared folder once", async () => {
  const albumId = randomUUID();
  const { error } = await db.from("gallery_albums").insert({ id: albumId, title: "Example Import" });
  assert.ok(!error);
  try {
    drive = { status: 200, files: [...["a", "b", "c", "huge", "page"].map((id) => image(`${id}-example`)),
      { id: "elsewhere", thumbnailLink: "https://example.com/secret=s220" }, { id: "no-preview" }, image("last-example")] };
    for (const denied of ["unauthenticated", "forbidden", "unavailable"]) {
      access = denied;
      assert.deepEqual(await importDrivePhotos(form(albumId)), { ok: false, code: denied });
    }
    assert.equal(requests.length, 0);
    access = "approved";

    const first = await importDrivePhotos(form(albumId));
    assert.deepEqual({ ...first, tried: first.tried.length }, { ok: true, added: 4, left: 2, failed: 2, tried: 6 });
    const second = await importDrivePhotos(form(albumId, link, first.tried));
    assert.deepEqual({ ...second, tried: second.tried.length }, { ok: true, added: 1, left: 0, failed: 1, tried: 2 });

    const saved = await photos(albumId);
    assert.deepEqual(saved.map(({ storage_key }) => storage_key.split("/")[2]), ["a-example", "b-example", "c-example", "huge-example", "last-example"]);
    assert.ok(saved.every(({ alt_text }) => /^Example Import, photo \d+$/.test(alt_text)));
    const copy = await db.storage.from("gallery-photos").download(saved[0].storage_key);
    assert.deepEqual(Buffer.from(await copy.data.arrayBuffer()), png);

    assert.deepEqual([...new Set(requests.map(({ url }) => url.hostname))].sort(), ["lh3.googleusercontent.com", "www.googleapis.com"]);
    assert.ok(requests.every(({ redirect }) => redirect === "error"), "Redirects could leave Google");
    const listing = requests.find(({ url }) => url.hostname === "www.googleapis.com");
    assert.equal(listing.url.searchParams.get("q"), "'exampleFolder123' in parents and mimeType contains 'image/' and trashed = false");
    assert.equal(listing.headers.get("x-goog-api-key"), "example-key");
    assert.ok(requests.every(({ url }) => !url.href.includes("example-key")), "The API key must stay out of URLs");
    const downloads = requests.filter(({ url }) => url.hostname !== "www.googleapis.com");
    assert.ok(downloads.every(({ headers }) => !headers.has("x-goog-api-key")), "The API key goes to the Drive API only");

    const bucket = db.storage.from("gallery-photos");
    const smallCopy = (storageKey) => bucket.download(storageKey.replace("drive/", "drive-small/"));
    for (const { storage_key } of saved) assert.equal((await smallCopy(storage_key)).error, null);

    drive.files = ["a", "b", "c", "huge", "last"].map((id) => image(`${id}-example`));
    requests = [];
    const repeated = await importDrivePhotos(form(albumId.toUpperCase(), `${link}&resourcekey=0-example`));
    assert.deepEqual(repeated, { ok: true, added: 0, left: 0, failed: 0, tried: [] });
    assert.equal(requests[0].headers.get("x-goog-drive-resource-keys"), "exampleFolder123/0-example");
    drive.files = [image("broken-example"), image("a-example")];
    assert.deepEqual(await importDrivePhotos(form(albumId)), { ok: false, code: "unavailable" });
    drive.files = [image("broken-example"), image("good-example")];
    const partly = await importDrivePhotos(form(albumId));
    assert.deepEqual([partly.ok, partly.added, partly.failed], [true, 1, 1]);
    const race = [image("race-example")];
    drive.files = race;
    const both = await Promise.all([importDrivePhotos(form(albumId)), importDrivePhotos(form(albumId))]);
    assert.ok(both.every(({ ok }) => ok));
    assert.equal((await photos(albumId)).length, 7);
    assert.equal((await db.storage.from("gallery-photos").download(`drive/${albumId}/race-example`)).error, null);

    assert.ok((await smallCopy(`drive/${albumId}/race-example`)).error, "A failed preview must not stop the import");

    const removal = new FormData();
    removal.set("id", saved[0].id);
    assert.deepEqual(await removeGalleryPhoto(null, removal), { ok: true });
    assert.ok((await bucket.download(saved[0].storage_key)).error);
    assert.ok((await smallCopy(saved[0].storage_key)).error, "Deleting a photo must delete its preview");

    const problems = [
      [{ status: 404, files: [] }, /Anyone with the link/], [{ status: 200, files: [] }, /directly in this folder/],
      [{ status: 403, files: [] }, /refused/], [{ status: 500, files: [] }, /didn’t respond/], [{ status: 200, files: race, next: "more" }, /1,000/],
    ];
    for (const [response, message] of problems) {
      drive = response;
      const result = await importDrivePhotos(form(albumId));
      assert.equal(result.code, "invalid");
      assert.match(result.fieldErrors.folder, message);
    }
    assert.match((await importDrivePhotos(form(albumId, "https://example.com/x"))).fieldErrors.folder, /Google Drive folder/);
    drive = { status: 200, files: race };
    assert.deepEqual(await importDrivePhotos(form(randomUUID())), { ok: false, code: "not_found" });
    delete process.env.GOOGLE_DRIVE_API_KEY;
    assert.match((await importDrivePhotos(form(albumId))).fieldErrors.folder, /isn’t set up/);
  } finally {
    const saved = await photos(albumId);
    await db.from("gallery_photos").delete().eq("album_id", albumId);
    await db.from("gallery_albums").delete().eq("id", albumId);
    if (saved.length) await db.storage.from("gallery-photos").remove(saved.flatMap(({ storage_key }) => [storage_key, storage_key.replace("drive/", "drive-small/")]));
  }
});

test("an import cannot take an album past the number of photos the admin list can show", async () => {
  const albumId = randomUUID();
  const album = await db.from("gallery_albums").insert({ id: albumId, title: "Example Full Album" });
  assert.ok(!album.error);
  process.env.GOOGLE_DRIVE_API_KEY = "example-key";
  try {
    const rows = Array.from({ length: 999 }, () => ({ album_id: albumId, storage_key: randomUUID(), alt_text: "Example photo" }));
    assert.ok(!(await db.from("gallery_photos").insert(rows)).error);
    drive = { status: 200, files: [image("one-example"), image("two-example")] };
    assert.match((await importDrivePhotos(form(albumId))).fieldErrors.folder, /up to 1,000/);
    drive.files = [image("one-example")];
    assert.equal((await importDrivePhotos(form(albumId))).added, 1);
  } finally {
    await db.from("gallery_photos").delete().eq("album_id", albumId);
    await db.from("gallery_albums").delete().eq("id", albumId);
    await db.storage.from("gallery-photos").remove([`drive/${albumId}/one-example`, `drive-small/${albumId}/one-example`]);
  }
});
