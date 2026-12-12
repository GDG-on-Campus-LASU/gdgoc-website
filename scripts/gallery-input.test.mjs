import assert from "node:assert/strict";
import test from "node:test";
import { galleryAlbumInput, galleryPhotoInput } from "../app/lib/content-input.ts";

const albumId = "00000000-0000-4000-8000-000000000081";
const image = new File([new Uint8Array([255, 216, 255, 224])], "example.jpg", { type: "image/jpeg" });

function form(values) {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return form;
}

test("album name is required, trimmed, length-limited and accepts one value", () => {
  assert.deepEqual(galleryAlbumInput(form({ title: "  Example Album  " })), { ok: true, value: { title: "Example Album" } });
  for (const title of ["   ", "x".repeat(121)]) assert.ok(galleryAlbumInput(form({ title })).fieldErrors.title);
  const duplicate = form({ title: "First" });
  duplicate.append("title", "Second");
  assert.ok(galleryAlbumInput(duplicate).fieldErrors.title);
});

test("publication requires the selected album, an alternative text and a single photo", async () => {
  const good = await galleryPhotoInput(form({ albumId, altText: "  Attendees listen to a talk  ", photo: image }));
  assert.equal(good.ok, true);
  assert.equal(good.value.altText, "Attendees listen to a talk");
  const invalid = await galleryPhotoInput(form({ albumId: "not-a-uuid", altText: " " }));
  assert.equal(invalid.ok, false);
  for (const field of ["albumId", "altText", "photo"]) assert.ok(invalid.fieldErrors[field]);
  const duplicate = form({ albumId, altText: "Example", photo: image });
  duplicate.append("photo", image);
  assert.ok((await galleryPhotoInput(duplicate)).fieldErrors.photo);
});

test("gallery rejects unsupported, mismatched and oversized uploads", async () => {
  const files = [
    new File(["<svg/>"], "example.svg", { type: "image/svg+xml" }),
    new File(["not a PNG"], "example.png", { type: "image/png" }),
    new File([new Uint8Array(2 * 1024 * 1024 + 1)], "example.jpg", { type: "image/jpeg" }),
  ];
  for (const photo of files) assert.ok((await galleryPhotoInput(form({ albumId, altText: "Example", photo }))).fieldErrors.photo);
});
