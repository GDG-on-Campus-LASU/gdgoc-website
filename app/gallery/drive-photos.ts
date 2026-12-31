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

/** Uploaded albums come first and replace a Drive album with the same name. */
export function joinAlbums(own: readonly Album[], drive: readonly Album[]) {
  const names = new Set(own.map(({ title }) => title.trim().toLowerCase()));
  return [...own, ...drive.filter(({ title }) => !names.has(title.toLowerCase()))];
}

/** Positions spread evenly through an album, so a preview doesn't show the same moment over and over. */
export function spread(length: number, count: number) {
  return Array.from({ length: Math.min(length, count) }, (_, i) => length <= count ? i : Math.floor((i * length) / count));
}
