import "server-only";

import driveAlbumList from "../data/drive-albums.json";
import { driveAlbum, joinAlbums, sameTitle } from "../gallery/drive-photos";
import { contentStore } from "./content-store";

export const GALLERY_PHOTOS = "gallery-photos";

const driveAlbums = driveAlbumList.map(driveAlbum);
export const driveAlbumNames = driveAlbums.map(({ title }) => title);
export const findDriveAlbum = (id: string) => driveAlbums.find((album) => album.id === id);

/** The chapter's Drive albums always show, with uploaded albums before them when the database can be read. */
export async function listGalleryAlbums() {
  const result = await contentStore()?.from("gallery_albums")
    .select("id,title,gallery_photos!inner(id,alt_text,storage_key)")
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .order("created_at", { referencedTable: "gallery_photos", ascending: false })
    .order("id", { referencedTable: "gallery_photos", ascending: false });
  return joinAlbums(result?.data ?? [], driveAlbums);
}

export async function listManagedAlbums() {
  const result = await contentStore()?.from("gallery_albums")
    .select("id,title,gallery_photos(id,alt_text)")
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .order("created_at", { referencedTable: "gallery_photos", ascending: false })
    .order("id", { referencedTable: "gallery_photos", ascending: false });
  return !result || result.error ? null : result.data;
}

export async function findGalleryAlbum(id: string) {
  const drive = findDriveAlbum(id);
  if (drive) return { status: "found", album: (await listGalleryAlbums()).find(({ title }) => sameTitle(title, drive.title)) ?? drive } as const;
  const result = await contentStore()?.from("gallery_albums")
    .select("id,title,gallery_photos!inner(id,alt_text,storage_key)").eq("id", id)
    .order("created_at", { referencedTable: "gallery_photos", ascending: false })
    .order("id", { referencedTable: "gallery_photos", ascending: false }).maybeSingle();
  if (!result || result.error) return { status: "unavailable" } as const;
  if (!result.data) return { status: "not-found" } as const;
  return { status: "found", album: joinAlbums([result.data], driveAlbums)[0] } as const;
}

export async function galleryAlbumIsPublic(id: string) {
  const result = await contentStore()?.from("gallery_photos").select("id").eq("album_id", id).limit(1).maybeSingle();
  return !result || result.error ? null : Boolean(result.data);
}
