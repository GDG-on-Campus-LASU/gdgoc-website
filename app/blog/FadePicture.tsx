"use client";

import { useEffect, useRef, useState } from "react";
import { Picture } from "./Picture";
import styles from "./pictures.module.css";

/** A picture that arrives like the gallery's: it fades in and eases back from slightly too close, once it has loaded and is on screen. */
export function FadePicture({ src, alt, sizes, eager }: { src: string; alt: string; sizes: string; eager?: boolean }) {
  const frame = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    }, { threshold: .15 });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  return <span ref={frame} className={styles.fade} data-shown={(state === "ready" && seen) || undefined}>
    {state === "missing"
      ? alt && <span className={styles.missing}>Picture unavailable</span>
      : <Picture src={src} alt={alt} sizes={sizes} eager={eager} onReady={() => setState("ready")} onMissing={() => setState("missing")} />}
  </span>;
}
