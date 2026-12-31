"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { croppedFlight, ease, fullPrint, tileMotion } from "../gallery/gallery-motion";
import { Picture } from "./Picture";
import type { BlogPicture } from "./pictures";
import styles from "./pictures.module.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A small contact sheet that moves like the gallery: tiles near the pointer come forward, and a picture flies out of its tile and back. */
export function PictureSheet({ pictures }: { pictures: BlogPicture[] }) {
  const grid = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const print = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const from = useRef<DOMRect | null>(null);
  const flight = useRef<Animation | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  /** `small` is the copy the sheet already loaded, shown until the large one arrives. */
  const [open, setOpen] = useState<{ index: number; small: string } | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  const shown = pictures.filter(({ src }) => !missing.includes(src));
  const picture = open && shown[open.index];

  const tileAt = (index: number) => grid.current?.children[index]?.querySelector<HTMLElement>("button");
  const smallAt = (index: number) => tileAt(index)?.querySelector("img")?.currentSrc ?? "";

  // The page is kept when someone leaves it, so an open picture would still be there on return.
  useEffect(() => {
    const box = dialog.current;
    return () => { cancelAnimationFrame(frame.current); box?.close(); };
  }, []);

  // Tiles fade in one after another as they are scrolled to.
  useEffect(() => {
    if (calm() || !grid.current) return;
    const observer = new IntersectionObserver((entries) => {
      entries.filter(({ isIntersecting }) => isIntersecting).forEach(({ target }, order) => {
        observer.unobserve(target);
        const timing = { duration: 900, delay: order * 45, easing: ease, fill: "backwards" } as const;
        target.firstElementChild?.animate([{ opacity: 0 }, { opacity: 1 }], timing);
        target.querySelector("img")?.animate([{ transform: "scale(1.14)" }, { transform: "none" }], timing);
      });
    });
    for (const tile of Array.from(grid.current.children)) observer.observe(tile);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const box = dialog.current;
    if (!picture || !box || box.open) return;
    box.showModal();
    if (from.current && print.current && !calm()) {
      flight.current = print.current.animate([croppedFlight(from.current, print.current.getBoundingClientRect()), fullPrint], { duration: 300, easing: ease });
    }
  }, [picture]);

  function spotlight(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== "mouse" || calm()) return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const tiles = Array.from(grid.current?.children ?? [], (item) => ({ item: item as HTMLElement, rect: item.getBoundingClientRect() }));
      for (const { item, rect } of tiles) {
        const { x, y, scale, opacity } = tileMotion((rect.left + rect.width / 2 - clientX) / (rect.width + 6), (rect.top + rect.height / 2 - clientY) / (rect.height + 6));
        // Tiles are larger here than in the gallery, so they grow less.
        item.style.setProperty("--tile-transform", `translate(${x * .6}px, ${y * .6}px) scale(${1 + (scale - 1) * .5})`);
        item.style.setProperty("--tile-opacity", String(opacity));
        item.style.zIndex = String(Math.round(scale * 100));
      }
    });
  }

  function settle() {
    cancelAnimationFrame(frame.current);
    for (const tile of Array.from(grid.current?.children ?? [])) {
      for (const name of ["--tile-transform", "--tile-opacity", "z-index"]) (tile as HTMLElement).style.removeProperty(name);
    }
  }

  function show(index: number, tile: HTMLElement) {
    from.current = tile.firstElementChild!.getBoundingClientRect();
    settle();
    setOpen({ index, small: smallAt(index) });
  }

  function move(step: number) {
    if (!open || dialog.current?.dataset.closing) return;
    const index = open.index + step;
    if (index >= 0 && index < shown.length) setOpen({ index, small: smallAt(index) });
  }

  function close() {
    const box = dialog.current;
    const sheet = print.current;
    if (!box?.open || box.dataset.closing) return;
    flight.current?.cancel();
    const tile = open && tileAt(open.index);
    if (!tile || !sheet || calm()) return box.close();
    tile.scrollIntoView({ block: "nearest", behavior: "instant" });
    box.dataset.closing = "true";
    flight.current = sheet.animate([fullPrint, croppedFlight(tile.getBoundingClientRect(), sheet.getBoundingClientRect())], { duration: 400, easing: ease, fill: "forwards" });
    void flight.current.finished.then(() => box.close(), () => {});
  }

  return <>
    <ul ref={grid} className={styles.sheet} onPointerMove={spotlight} onPointerLeave={settle}>
      {shown.map(({ src, alt }, index) => <li key={src}>
        <button type="button" aria-label={`Open picture ${index + 1} of ${shown.length}: ${alt || "no description"}`} onClick={(event) => show(index, event.currentTarget)}>
          <span className={styles.tile}><Picture src={src} alt="" sizes="(max-width: 700px) 33vw, 190px" onMissing={() => setMissing((list) => [...list, src])} /></span>
        </button>
      </li>)}
    </ul>
    <dialog ref={dialog} className={styles.viewer} aria-label="Article pictures"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClose={(event) => {
        delete event.currentTarget.dataset.closing;
        flight.current?.cancel();
        if (open) tileAt(open.index)?.focus({ preventScroll: true });
        setOpen(null);
      }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      onKeyDown={(event) => { if (event.key === "ArrowRight") move(1); else if (event.key === "ArrowLeft") move(-1); }}
      onTouchStart={({ touches }) => { touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null; }}
      onTouchEnd={({ changedTouches }) => {
        const end = changedTouches[0];
        if (!touch.current) return;
        const across = end.clientX - touch.current.x;
        if (Math.abs(across) > 40 && Math.abs(across) > Math.abs(end.clientY - touch.current.y)) move(across < 0 ? 1 : -1);
        touch.current = null;
      }}>
      {open && picture && <>
        <div ref={print} className={styles.print}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {open.small && <img key={open.small} src={open.small} alt="" referrerPolicy="no-referrer" />}
          <Picture key={picture.src} src={picture.src} alt={picture.alt} sizes="(max-width: 920px) 100vw, 920px" eager />
        </div>
        <div className={styles.controls}>
          <button type="button" disabled={open.index === 0} onClick={() => move(-1)} aria-label="Previous picture">←</button>
          <p aria-live="polite">{open.index + 1} / {shown.length}</p>
          <button type="button" disabled={open.index === shown.length - 1} onClick={() => move(1)} aria-label="Next picture">→</button>
          <button type="button" onClick={close}>Close</button>
        </div>
      </>}
    </dialog>
  </>;
}
