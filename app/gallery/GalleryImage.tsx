"use client";

import { useEffect, useState } from "react";
import { backupUrl, isDrivePhoto, photoUrl } from "./drive-photos";
import styles from "./gallery.module.css";

export function GalleryImage({ id, alt, thumbnail = false }: { id: string; alt: string; thumbnail?: boolean }) {
  const drive = isDrivePhoto(id);
  const [tries, setTries] = useState(0);
  // Moving along the ruler passes many photos, so the large copy loads only once one is settled on.
  const [settled, setSettled] = useState(thumbnail || !drive);
  useEffect(() => {
    if (settled) return;
    const timer = setTimeout(() => setSettled(true), 200);
    return () => clearTimeout(timer);
  }, [settled]);
  const small = thumbnail || !settled;
  if (tries > (drive ? 1 : 0)) return <span className={styles.missing} role="img" aria-label={`${alt}. Photo unavailable.`}>Photo unavailable</span>;
  // The private media route checks the record on every request; do not cache it in the image optimizer.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={tries ? backupUrl(id, small) : photoUrl(id, small)} alt={alt} loading={thumbnail ? "lazy" : "eager"} decoding="async" draggable={false} referrerPolicy="no-referrer" onError={() => setTries(tries + 1)} />;
}
