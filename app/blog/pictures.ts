import { backupUrl, photoUrl } from "../gallery/drive-photos.ts";

export type BlogPicture = { src: string; alt: string };
export type ChapterAlbum = { id: string; title: string; photos: string[] };

const entities: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" };
const decode = (text: string) => text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (whole, hex, dec, name) =>
  hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : entities[name] ?? whole);
const attribute = (tag: string, name: string) => decode(tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"))?.[1] ?? "");
const usable = (src: string) => /^https:\/\//i.test(src) || src.startsWith("/gallery/photos/");

/** The pictures a writer placed in an article, in reading order. */
export function picturesIn(html: string): BlogPicture[] {
  const found = (html.match(/<img\b[^>]*>/gi) ?? []).map((tag) => ({ src: attribute(tag, "src"), alt: attribute(tag, "alt") }));
  return found.filter(({ src }, index) => usable(src) && found.findIndex((other) => other.src === src) === index);
}

/** A picture that opens the article becomes its cover, so it is taken out of the text rather than shown twice. */
export function splitCover(html: string): { cover: BlogPicture | null; body: string } {
  const opening = html.match(/^\s*<p>\s*(<img\b[^>]*>)\s*<\/p>/i);
  const cover = opening ? picturesIn(opening[1])[0] : undefined;
  return cover ? { cover, body: html.slice(opening![0].length) } : { cover: null, body: html };
}

/** Google refuses its photos to pages that say where the request came from, and article HTML arrives without this set. */
export const quietPictures = (html: string) => html.replace(/<img\b/gi, '<img referrerpolicy="no-referrer" loading="lazy"');

const plain = (text: string) => ` ${text.toLowerCase().replace(/[^a-z\d]+/g, " ").trim()} `;

/** Chapter photos for an article without enough of its own: from the event it mentions, or else an album that stays the same on every visit. */
export function chapterPictures(post: { slug: string; title: string; tags: string[] }, albums: readonly ChapterAlbum[], count: number) {
  const about = plain([post.slug, post.title, ...post.tags].join(" "));
  let seed = 0;
  for (const letter of post.slug) seed = (Math.imul(seed, 31) + letter.charCodeAt(0)) >>> 0;
  const album = albums.find(({ title }) => about.includes(plain(title))) ?? albums[seed % albums.length];
  // Spread through the album, because neighbouring photos are often near copies.
  const gap = Math.max(1, Math.floor(album.photos.length / count));
  const pictures = album.photos.slice(0, count * gap).filter((_, index) => index % gap === seed % gap)
    .map((id) => ({ src: photoUrl(id), alt: `${album.title}, chapter photo` }));
  return { album: { id: album.id, title: album.title }, pictures };
}

/** The chapter photo standing in as a cover. The blog list and the article must agree on it. */
export const chapterCover = (post: { slug: string; title: string; tags: string[] }, albums: readonly ChapterAlbum[]) => chapterPictures(post, albums, 8).pictures[7];

const drivePhoto = /^https:\/\/lh3\.googleusercontent\.com\/d\/([\w-]+)=w\d+$/;
/** Drive photos come in any width, and have a second address to try when the first fails. */
export function pictureSources(src: string) {
  const id = src.match(drivePhoto)?.[1];
  if (!id) return { src };
  return { src, srcSet: [400, 800, 1600].map((width) => `https://lh3.googleusercontent.com/d/${id}=w${width} ${width}w`).join(", "), backup: backupUrl(id) };
}

/** Turns what a writer pastes into a picture address, or null when it can't be one. A Drive sharing link points at a page, not the picture. */
export function pictureFromLink(value: string): string | null {
  let url: URL;
  try { url = new URL(value.trim()); } catch { return null; }
  if (url.protocol !== "https:") return null;
  if (url.hostname === "drive.google.com") {
    const id = url.pathname.match(/^\/file\/(?:u\/\d+\/)?d\/([\w-]+)/)?.[1] ?? url.searchParams.get("id");
    return id && /^[\w-]+$/.test(id) ? photoUrl(id) : null;
  }
  // Brackets would end the picture early once the article is stored as Markdown.
  return url.href.replace(/\(/g, "%28").replace(/\)/g, "%29");
}
