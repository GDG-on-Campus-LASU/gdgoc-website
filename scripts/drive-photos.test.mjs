import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { imagesInFolderPage, previewKey } from "../app/lib/drive.ts";
import { driveAlbum, fullSizeUrl, joinAlbums, photoUrl, shuffled } from "../app/gallery/drive-photos.ts";

const albums = JSON.parse(fs.readFileSync(new URL("../app/data/drive-albums.json", import.meta.url)));

test("Drive albums have unique names and valid, unrepeated photos", () => {
  const ids = albums.flatMap(({ photos }) => photos);
  assert.equal(new Set(albums.map(({ id }) => id)).size, albums.length);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(albums.every(({ photos }) => photos.length) && ids.every((id) => /^[\w-]{20,60}$/.test(id)));
});

test("uploaded photos stay on this site and Drive photos load from Google", () => {
  const uploaded = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";
  assert.equal(photoUrl(uploaded, true), `/gallery/photos/${uploaded}?size=small`);
  assert.equal(fullSizeUrl(uploaded), `/gallery/photos/${uploaded}`);
  assert.equal(photoUrl("abc", true), "https://lh3.googleusercontent.com/d/abc=w400");
});

test("an uploaded album is shown together with the Drive album of the same name", () => {
  const drive = [driveAlbum({ id: "a", title: "Jam", photos: ["x", "z"] }), driveAlbum({ id: "b", title: "Hangout", photos: ["y"] })];
  const own = [{ id: "1", title: " jam ", gallery_photos: [{ id: "p", alt_text: "New", storage_key: "drive/1/x" }] }];
  const albums = joinAlbums(own, drive);
  assert.deepEqual(albums.map(({ id, gallery_photos }) => [id, gallery_photos.map((photo) => photo.id)]), [["1", ["p", "z"]], ["b", ["y"]]]);
  assert.equal("storage_key" in albums[0].gallery_photos[0], false);
});

test("a shared folder page lists its photos only", () => {
  const entry = (id, name) => `<div class="flip-entry" id="entry-${id}" tabindex="0"><div class="flip-entry-title">${name}</div></div>`;
  const page = `<html>${entry("one", "IMG_1.JPG")}${entry("two", "clip.mp4")}${entry("three", "Epe campus")}${entry("four", "a.heic")}</html>`;
  assert.deepEqual(imagesInFolderPage(page).map(({ id }) => id), ["one", "four"]);
});

test("imported and uploaded photos have a small copy", () => {
  assert.equal(previewKey("drive/a/b"), "drive-small/a/b");
  assert.equal(previewKey("upload/a/b"), "upload-small/a/b");
  assert.equal(previewKey("3f2504e0"), null);
});

test("a shuffle keeps every photo and repeats for the same seed", () => {
  const items = Array.from({ length: 50 }, (_, i) => i);
  const order = shuffled(items, 7);
  assert.deepEqual([...order].sort((a, b) => a - b), items);
  assert.deepEqual(shuffled(items, 7), order);
  assert.notDeepEqual(shuffled(items, 8), order);
  assert.notDeepEqual(order, items);
});
