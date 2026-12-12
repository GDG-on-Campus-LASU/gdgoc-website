import "server-only";

import { contentStore } from "./content-store";

export const GALLERY_PHOTOS = "gallery-photos";

export async function listGalleryAlbums() {
  const result = await contentStore()?.from("gallery_albums")
    .select("id,title,gallery_photos!inner(id,alt_text)")
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .order("created_at", { referencedTable: "gallery_photos", ascending: false })
    .order("id", { referencedTable: "gallery_photos", ascending: false });
  return !result || result.error ? null : result.data;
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
  const result = await contentStore()?.from("gallery_albums")
    .select("id,title,gallery_photos!inner(id,alt_text)").eq("id", id)
    .order("created_at", { referencedTable: "gallery_photos", ascending: false })
    .order("id", { referencedTable: "gallery_photos", ascending: false }).maybeSingle();
  if (!result || result.error) return { status: "unavailable" } as const;
  if (!result.data) return { status: "not-found" } as const;
  return { status: "found", album: result.data } as const;
}

export async function galleryAlbumIsPublic(id: string) {
  const result = await contentStore()?.from("gallery_photos").select("id").eq("album_id", id).limit(1).maybeSingle();
  return !result || result.error ? null : Boolean(result.data);
}
