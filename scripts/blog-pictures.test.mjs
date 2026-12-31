import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { chapterPictures, pictureFromLink, picturesIn, pictureSources, quietPictures, splitCover } from "../app/blog/pictures.ts";

const albums = JSON.parse(readFileSync(new URL("../app/data/drive-albums.json", import.meta.url), "utf8"));
const post = { slug: "choosing-your-first-track", title: "How to pick your first track", tags: ["tracks"] };

test("reads a writer's pictures once each and skips unsafe addresses", () => {
  const html = '<p><img src="https://a.test/1.jpg?a=1&#x26;b=2" alt="Ada &#x26; Bola"></p><img src="https://a.test/1.jpg?a=1&#x26;b=2"><img src="http://a.test/2.jpg"><img src="data:image/png;base64,AA"><img src="/gallery/photos/1" alt="">';
  assert.deepEqual(picturesIn(html), [{ src: "https://a.test/1.jpg?a=1&b=2", alt: "Ada & Bola" }, { src: "/gallery/photos/1", alt: "" }]);
});

test("only an opening picture becomes the cover", () => {
  assert.deepEqual(splitCover('<p><img src="https://a.test/1.jpg" alt="A"></p>\n<p>Hi</p>'), { cover: { src: "https://a.test/1.jpg", alt: "A" }, body: "\n<p>Hi</p>" });
  const later = '<p>Hi</p><p><img src="https://a.test/1.jpg"></p>';
  assert.deepEqual(splitCover(later), { cover: null, body: later });
});

test("chapter photos are steady, different, and follow the event mentioned", () => {
  const first = chapterPictures(post, albums, 8);
  assert.deepEqual(first, chapterPictures(post, albums, 8));
  assert.equal(new Set(first.pictures.map(({ src }) => src)).size, 8);
  assert.equal(chapterPictures({ ...post, tags: ["builders-jam"] }, albums, 8).album.id, "builders-jam");
  for (const album of albums) assert.equal(chapterPictures(post, [album], 8).pictures.length, 8, album.title);
});

test("turns pasted links into picture addresses", () => {
  const drive = "https://lh3.googleusercontent.com/d/abc_1-2=w1600";
  assert.equal(pictureFromLink("https://drive.google.com/file/d/abc_1-2/view?usp=sharing"), drive);
  assert.equal(pictureFromLink("https://drive.google.com/open?id=abc_1-2"), drive);
  assert.equal(pictureFromLink("https://a.test/x(1).jpg"), "https://a.test/x%281%29.jpg");
  for (const bad of ["", "photo.jpg", "http://a.test/1.jpg", "javascript:alert(1)", "https://drive.google.com/drive/folders/abc"]) assert.equal(pictureFromLink(bad), null, bad);
});

test("Drive photos come in several widths with a second address", () => {
  const sources = pictureSources("https://lh3.googleusercontent.com/d/abc=w1600");
  assert.match(sources.srcSet, /=w400 400w, .*=w1600 1600w/);
  assert.match(sources.backup, /^https:\/\/drive\.google\.com\/thumbnail\?id=abc/);
  assert.deepEqual(pictureSources("https://a.test/1.jpg"), { src: "https://a.test/1.jpg" });
});

test("article pictures don't tell other sites where they are shown", () => {
  assert.equal(quietPictures('<p>&#x3C;img <img src="https://a.test/1.jpg"></p>'), '<p>&#x3C;img <img referrerpolicy="no-referrer" loading="lazy" src="https://a.test/1.jpg"></p>');
});
