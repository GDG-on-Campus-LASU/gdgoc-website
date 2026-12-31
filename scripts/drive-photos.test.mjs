import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { driveAlbum, fullSizeUrl, joinAlbums, photoUrl, spread } from "../app/gallery/drive-photos.ts";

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

test("an uploaded album replaces the Drive album with the same name", () => {
  const drive = [driveAlbum({ id: "a", title: "Jam", photos: ["x"] }), driveAlbum({ id: "b", title: "Hangout", photos: ["y"] })];
  const own = [{ id: "1", title: " jam ", gallery_photos: [] }];
  assert.deepEqual(joinAlbums(own, drive).map(({ id }) => id), ["1", "b"]);
});

test("previews are spread through an album", () => {
  assert.deepEqual(spread(3, 12), [0, 1, 2]);
  assert.deepEqual(spread(100, 4), [0, 25, 50, 75]);
});
