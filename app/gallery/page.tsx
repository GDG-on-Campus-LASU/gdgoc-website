import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { RetryButton } from "../RetryButton";
import { listGalleryAlbums } from "../lib/gallery-store";
import { PhotoIndex } from "./PhotoIndex";
import styles from "./gallery.module.css";

export const metadata: Metadata = {
  title: "Gallery | GDGOC LASU",
  description: "Browse photos from GDGOC LASU events and activities.",
};

async function Photos() {
  await connection();
  const albums = await listGalleryAlbums();
  if (!albums) return <p className={styles.note} role="alert">Couldn’t load the gallery. <RetryButton /></p>;
  if (!albums.length) return <p className={styles.note}>No photos have been published yet.</p>;
  return <PhotoIndex albums={albums} />;
}

export default function GalleryPage() {
  return <main id="main" className={styles.canvas}>
    <h1 className="sr-only">Gallery</h1>
    <Suspense fallback={<p className={styles.note} role="status">Loading photos…</p>}><Photos /></Suspense>
  </main>;
}
