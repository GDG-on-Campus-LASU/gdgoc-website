import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { listGalleryAlbums } from "../lib/gallery-store";
import { newSeed } from "./drive-photos";
import { PhotoIndex } from "./PhotoIndex";
import styles from "./gallery.module.css";

export const metadata: Metadata = {
  title: "Gallery | GDGOC LASU",
  description: "Browse photos from GDGOC LASU events and activities.",
};

async function Photos() {
  await connection();
  return <PhotoIndex albums={await listGalleryAlbums()} seed={newSeed()} />;
}

export default function GalleryPage() {
  return <main id="main" className={styles.canvas}>
    <h1 className="sr-only">Gallery</h1>
    <Suspense fallback={<p className={styles.note} role="status">Loading photos…</p>}><Photos /></Suspense>
  </main>;
}
