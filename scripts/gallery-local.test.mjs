import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";

function localOrigin(value) {
  const url = new URL(value);
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname), "Test endpoints must be local");
  return url.origin;
}

const app = localOrigin(process.env.SITE_ORIGIN);
const api = localOrigin(process.env.SUPABASE_URL);
const auth = { persistSession: false, autoRefreshToken: false };
const db = createClient(api, process.env.SUPABASE_SECRET_KEY, { auth });
const visitor = createClient(api, process.env.SUPABASE_PUBLISHABLE_KEY, { auth });
const bucket = db.storage.from("gallery-photos");
const image = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l5cAAAAASUVORK5CYII=", "base64");

function checked(result) {
  assert.ok(!result.error, `Local Supabase error: ${result.error?.code ?? result.error?.statusCode ?? "unknown"}`);
  return result.data;
}

function page(path) {
  return fetch(new URL(path, app), { redirect: "manual", signal: AbortSignal.timeout(20000) });
}

test("the grid gets the small copy of an imported photo, or the full photo without one", async () => {
  const id = randomUUID();
  const photoId = randomUUID();
  const full = `drive/${id}/example`;
  const small = `drive-small/${id}/example`;
  const smallImage = Buffer.concat([image, Buffer.from("small")]);
  const bytes = async (query) => Buffer.from(await (await page(`/gallery/photos/${photoId}${query}`)).arrayBuffer());
  try {
    checked(await db.from("gallery_albums").insert({ id, title: `Example Preview ${id}` }));
    checked(await bucket.upload(full, image, { contentType: "image/png" }));
    checked(await bucket.upload(small, smallImage, { contentType: "image/png" }));
    assert.equal((await page(`/gallery/photos/${photoId}?size=small`)).status, 404);
    checked(await db.from("gallery_photos").insert({ id: photoId, album_id: id, storage_key: full, alt_text: "Example photo" }));
    assert.ok((await (await page(`/gallery/${id}`)).text()).includes(`/gallery/photos/${photoId}?size=small`));
    assert.deepEqual(await bytes("?size=small"), smallImage);
    assert.deepEqual(await bytes(""), image);
    checked(await bucket.remove([small]));
    assert.deepEqual(await bytes("?size=small"), image);
  } finally {
    checked(await db.from("gallery_photos").delete().eq("id", photoId));
    checked(await db.from("gallery_albums").delete().eq("id", id));
    checked(await bucket.remove([full, small]));
  }
});

test("public gallery exposes only populated albums and referenced photos", async () => {
  const id = randomUUID();
  const photoId = randomUUID();
  const eventId = randomUUID();
  const key = randomUUID();
  const title = `Example Album ${id}`;
  const album = `/gallery/${id}`;
  const photo = `/gallery/photos/${photoId}`;
  try {
    checked(await db.from("gallery_albums").insert({ id, title }));
    assert.ok(!(await (await page("/gallery")).text()).includes(title));
    assert.equal((await page(album)).status, 404);
    assert.equal((await page("/gallery/not-an-id")).status, 404);
    checked(await bucket.upload(key, image, { contentType: "image/png" }));
    assert.ok((await visitor.storage.from("gallery-photos").download(key)).error);
    assert.equal((await page(photo)).status, 404);
    checked(await db.from("gallery_photos").insert({ id: photoId, album_id: id, storage_key: key, alt_text: "Example & sample photo" }));
    const index = await page("/gallery");
    assert.equal(index.status, 200);
    assert.ok((await index.text()).includes(title));
    const detail = await page(album);
    assert.equal(detail.status, 200);
    const detailHtml = await detail.text();
    assert.ok(detailHtml.includes('alt="Example &amp; sample photo"'));
    assert.ok(!detailHtml.includes(key));
    const media = await page(photo);
    assert.equal(media.status, 200);
    assert.equal(media.headers.get("content-type"), "image/png");
    assert.equal(media.headers.get("x-content-type-options"), "nosniff");
    assert.equal(media.headers.get("cache-control"), "no-store");
    assert.deepEqual(Buffer.from(await media.arrayBuffer()), image);
    checked(await db.from("chapter_events").insert({ id: eventId, title, starts_at: new Date().toISOString() }));
    checked(await db.from("chapter_events").delete().eq("id", eventId));
    assert.equal((await page(album)).status, 200);
    assert.equal((await db.from("gallery_albums").delete().eq("id", id)).error?.code, "23503");
    checked(await db.from("gallery_photos").delete().eq("id", photoId));
    assert.equal((await page(photo)).status, 404);
    assert.equal((await page(album)).status, 404);
    assert.ok(!(await (await page("/gallery")).text()).includes(title));
    checked(await db.from("gallery_albums").delete().eq("id", id));
  } finally {
    checked(await db.from("gallery_photos").delete().eq("id", photoId));
    checked(await db.from("gallery_albums").delete().eq("id", id));
    checked(await db.from("chapter_events").delete().eq("id", eventId));
    checked(await bucket.remove([key]));
  }
});
