"use client";

import { useState } from "react";
import styles from "./gallery.module.css";

export function GalleryImage({ id, alt, thumbnail = false }: { id: string; alt: string; thumbnail?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className={styles.missing} role="img" aria-label={`${alt}. Photo unavailable.`}>Photo unavailable</span>;
  // The private media route checks the record on every request; do not cache it in the image optimizer.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/gallery/photos/${id}${thumbnail ? "?size=small" : ""}`} alt={alt} loading={thumbnail ? "lazy" : "eager"} decoding="async" draggable={false} onError={() => setFailed(true)} />;
}
