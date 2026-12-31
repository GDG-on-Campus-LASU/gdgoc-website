export type Photo = { id: string; alt_text: string };
export type Album = { id: string; title: string; gallery_photos: Photo[] };

const uploaded = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
export const isDrivePhoto = (id: string) => !uploaded.test(id);

/** Photos uploaded in the admin come from this site. The older albums come straight from the chapter's shared Google Drive folders. */
export function photoUrl(id: string, small = false) {
  if (isDrivePhoto(id)) return `https://lh3.googleusercontent.com/d/${id}=w${small ? 400 : 1600}`;
  return `/gallery/photos/${id}${small ? "?size=small" : ""}`;
}
/** Tried once if the first address fails, for example when Google limits it. */
export const backupUrl = (id: string, small = false) => `https://drive.google.com/thumbnail?id=${id}&sz=w${small ? 400 : 1600}`;
export const fullSizeUrl = (id: string) => isDrivePhoto(id) ? `https://drive.google.com/file/d/${id}/view` : photoUrl(id);

export function driveAlbum({ id, title, photos }: { id: string; title: string; photos: string[] }): Album {
  return { id, title, gallery_photos: photos.map((photo, index) => ({ id: photo, alt_text: `${title}, photo ${index + 1}` })) };
}

type StoredAlbum = { id: string; title: string; gallery_photos: (Photo & { storage_key: string })[] };
export const sameTitle = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Uploaded albums come first. One with the same name as a Drive album is shown together with it, without repeating photos imported from it. */
export function joinAlbums(own: readonly StoredAlbum[], drive: readonly Album[]): Album[] {
  const left = [...drive];
  const joined = own.map(({ id, title, gallery_photos }) => {
    const match = left.findIndex((album) => sameTitle(album.title, title));
    const [older] = match < 0 ? [] : left.splice(match, 1);
    const imported = new Set(gallery_photos.map(({ storage_key }) => storage_key.split("/").pop()));
    return { id, title, gallery_photos: [
      ...gallery_photos.map(({ id, alt_text }) => ({ id, alt_text })),
      ...(older?.gallery_photos.filter((photo) => !imported.has(photo.id)) ?? []),
    ] };
  });
  return [...joined, ...left];
}

/** A repeatable shuffle: the same seed gives the same order on the server and in the browser. */
export function shuffled<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  let state = seed >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    const j = ((mixed ^ (mixed >>> 14)) >>> 0) % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
