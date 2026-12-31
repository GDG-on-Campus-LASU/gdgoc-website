"use client";

import { useState } from "react";
import { pictureSources } from "./pictures";

/** Tries a Drive photo's second address before giving up, then leaves the space to `onMissing`. */
export function Picture({ src, alt, sizes, eager, onReady, onMissing }: { src: string; alt: string; sizes: string; eager?: boolean; onReady?: () => void; onMissing?: () => void }) {
  const { src: first, srcSet, backup } = pictureSources(src);
  const [failed, setFailed] = useState(false);
  const fail = () => { if (backup && !failed) setFailed(true); else onMissing?.(); };
  // Pictures can come from any site a writer links to, which the image optimizer would refuse.
  // eslint-disable-next-line @next/next/no-img-element
  return <img
    ref={(image) => {
      // It may have finished, or failed, before this page became interactive.
      if (!image?.complete) return;
      if (image.naturalWidth) onReady?.();
      else if (eager) fail();
    }}
    src={failed && backup ? backup : first} srcSet={failed ? undefined : srcSet} sizes={sizes} alt={alt}
    loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} referrerPolicy="no-referrer"
    onLoad={onReady} onError={fail}
  />;
}
