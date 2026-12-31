import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RetryButton } from "../../RetryButton";
import { recordId } from "../../lib/content-input";
import { findDriveAlbum, findGalleryAlbum } from "../../lib/gallery-store";
import { PhotoIndex } from "../PhotoIndex";
import styles from "../gallery.module.css";

type Props = { params: Promise<{ id: string }> };

async function Album({ params }: Props) {
  const { id } = await params;
  const drive = findDriveAlbum(id);
  if (!drive && !recordId(id)) notFound();
  const result = drive ? { status: "found", album: drive } as const : await findGalleryAlbum(id);
  if (result.status === "not-found") notFound();
  if (result.status === "unavailable") return <p className={styles.note} role="alert">Couldn’t load this album. <RetryButton /></p>;
  return <>
    <h1 className="sr-only">{result.album.title}</h1>
    <PhotoIndex albums={[result.album]} />
  </>;
}

export default function AlbumPage({ params }: Props) {
  return <main id="main" className={styles.canvas}>
    <Link href="/gallery" className={styles.back}>All albums</Link>
    <Suspense fallback={<p className={styles.note} role="status">Loading album…</p>}><Album params={params} /></Suspense>
  </main>;
}
