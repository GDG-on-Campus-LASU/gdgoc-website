"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Picture } from "./Picture";
import styles from "./pictures.module.css";

const COLUMNS = 10;
const ROWS = 6;
/** Squares clear roughly from the top left, with enough scatter to look like a picture loading in. */
const squares = Array.from({ length: COLUMNS * ROWS }, (_, index) => {
  const scatter = ((index * 7919) % 61) / 61;
  return { "--wait": Math.round(((index % COLUMNS) + Math.floor(index / COLUMNS)) * 28 + scatter * 420) } as CSSProperties;
});

/** A picture that arrives as coloured squares, then clears once it has loaded and is on screen. */
export function PixelPicture({ src, alt, sizes, eager }: { src: string; alt: string; sizes: string; eager?: boolean }) {
  const frame = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    }, { threshold: .3 });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  return <span ref={frame} className={styles.pixels} data-clear={(state !== "loading" && seen) || undefined}>
    {state === "missing"
      ? alt && <span className={styles.missing}>Picture unavailable</span>
      : <Picture src={src} alt={alt} sizes={sizes} eager={eager} onReady={() => setState("ready")} onMissing={() => setState("missing")} />}
    <span className={styles.squares} aria-hidden="true">{squares.map((style, index) => <i key={index} style={style} />)}</span>
  </span>;
}
