"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { Mark } from "../Masthead";
import { GalleryImage } from "./GalleryImage";
import { fullSizeUrl, newSeed, shuffled, type Album } from "./drive-photos";
import { PhotoRuler } from "./PhotoRuler";
import { nextZoom, tileMotion } from "./gallery-motion";
import styles from "./gallery.module.css";

const previewCount = 12;
const pageSize = 60;
const cards = ["var(--google-blue)", "var(--google-red)", "var(--google-yellow)", "var(--google-green)"];
// Set after the first view in this browser tab, so coming back to the gallery deals different photos.
let viewed = false;

/** Where a photo is thrown from. Uneven steps make neighbours differ, and whole numbers match between server and browser. */
function thrown(index: number) {
  return {
    "--card": cards[(index + Math.floor(index / 8)) % 4],
    "--throw-x": `${(index * 73) % 241 - 120}px`,
    "--throw-turn": `${(index * 47) % 61 - 30}deg`,
    "--throw-delay": `${Math.min(index % pageSize, 40) * 28}ms`,
  } as CSSProperties;
}
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(.16, 1, .3, 1)";
const number = (value: number, count: number) => String(value).padStart(Math.max(2, String(count).length), "0");

function mapped(source: DOMRect, target: DOMRect) {
  return `translate(${source.left - target.left}px, ${source.top - target.top}px) scale(${source.width / target.width}, ${source.height / target.height})`;
}

function croppedFlight(source: DOMRect, target: DOMRect): Keyframe {
  const scale = Math.max(source.width / target.width, source.height / target.height);
  const x = (target.width - source.width / scale) / 2;
  const y = (target.height - source.height / scale) / 2;
  return {
    transform: `translate(${source.left - target.left - x * scale}px, ${source.top - target.top - y * scale}px) scale(${scale})`,
    clipPath: `inset(${y}px ${x}px)`,
  };
}

const fullPrint = { transform: "none", clipPath: "inset(0px)" };

function trackCursor(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const cursor = event.currentTarget.querySelector<HTMLElement>(`[data-gallery-cursor]`);
  if (!cursor) return;
  const label = (event.target as Element).closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
  if (cursor.dataset.label !== label) {
    cursor.dataset.label = label;
    cursor.textContent = label;
  }
  cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
  cursor.dataset.visible = "";
}

function hideCursor(event: PointerEvent<HTMLElement>) {
  const cursor = event.currentTarget.querySelector<HTMLElement>("[data-gallery-cursor]");
  if (cursor) delete cursor.dataset.visible;
}

export function PhotoIndex({ albums, seed: firstSeed = 0 }: { albums: Album[]; seed?: number }) {
  const [seed, setSeed] = useState(firstSeed);
  const [filter, setFilter] = useState<string | null>(null);
  const [limit, setLimit] = useState(pageSize);
  const [preview, setPreview] = useState<string | null>(null);
  const [selection, setSelection] = useState<{ albumId: string; index: number; previous: number } | null>(null);
  const [zoom, setZoom] = useState<0 | 1 | 2>(0);
  const [browsed, setBrowsed] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  const gridFrame = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const print = useRef<HTMLDivElement>(null);
  const dial = useRef<SVGPathElement>(null);
  const categoryLine = useRef<HTMLSpanElement>(null);
  const zoomButton = useRef<HTMLButtonElement>(null);
  const origin = useRef<HTMLAnchorElement | null>(null);
  const openBounds = useRef<DOMRect | null>(null);
  const categoryBounds = useRef<DOMRect | null>(null);
  const zoomBounds = useRef<DOMRect | null>(null);
  const flight = useRef<Animation | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const suppressTap = useRef(false);
  const album = albums.find(({ id }) => id === selection?.albumId);
  const index = selection?.index ?? 0;
  const photo = album?.gallery_photos[index];
  const count = album?.gallery_photos.length ?? 0;
  const visible = useMemo(() => filter ? albums.filter(({ id }) => id === filter) : albums, [albums, filter]);
  const total = visible.reduce((length, entry) => length + entry.gallery_photos.length, 0);

  const sampled = visible.length > 1;
  const tiles = useMemo(() => {
    const photosOf = (entry: Album) => entry.gallery_photos.map((image, position) => ({ entry, position, image }));
    // A few random photos from every album, mixed together, so small albums aren't lost among large ones.
    return sampled ? shuffled(visible.flatMap((entry, index) => shuffled(photosOf(entry), seed + index + 1).slice(0, previewCount)), seed)
      : visible.flatMap((entry) => photosOf(entry).slice(0, limit));
  }, [visible, sampled, seed, limit]);

  useEffect(() => () => cancelAnimationFrame(gridFrame.current), []);

  // Next.js keeps a visited page and runs this again when it is shown again. Before paint, so the old photos never flash.
  useLayoutEffect(() => {
    // The extra render is the point: being shown again is the only signal that the visitor came back.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (viewed) setSeed(newSeed());
    viewed = true;
  }, []);

  // Photos further down land as they are scrolled to. The first screen is animated in CSS, so it needs no script.
  useEffect(() => {
    if (reduceMotion() || !grid.current) return;
    const observer = new IntersectionObserver((entries) => {
      const arriving = entries.filter(({ isIntersecting }) => isIntersecting);
      arriving.forEach(({ target }, order) => {
        observer.unobserve(target);
        target.firstElementChild?.animate([
          { transform: `translateY(90px) rotate(${order % 2 ? 7 : -7}deg) scale(.86)`, opacity: 0 },
          { transform: "none", opacity: 1 },
        ], { duration: 650, delay: order * 55, easing: ease, fill: "backwards" });
      });
    });
    for (const tile of Array.from(grid.current.children)) {
      if (tile.getBoundingClientRect().top > innerHeight) observer.observe(tile);
    }
    return () => observer.disconnect();
  }, [tiles]);

  useLayoutEffect(() => {
    const element = dialog.current;
    const frame = print.current;
    if (!photo || !element || !frame || element.open) return;
    element.showModal();
    if (!reduceMotion() && openBounds.current) {
      flight.current = frame.animate([croppedFlight(openBounds.current, frame.getBoundingClientRect()), fullPrint], { duration: 300, easing: ease });
      const line = categoryLine.current;
      if (line && categoryBounds.current) {
        line.animate([{ transform: mapped(categoryBounds.current, line.getBoundingClientRect()) }, { transform: "none" }], { duration: 300, easing: ease });
      }
    }
  }, [photo]);

  useLayoutEffect(() => {
    const frame = print.current;
    if (!frame || !zoomBounds.current) return;
    const source = zoomBounds.current;
    zoomBounds.current = null;
    if (!reduceMotion()) {
      flight.current?.cancel();
      flight.current = frame.animate([{ transform: mapped(source, frame.getBoundingClientRect()) }, { transform: "none" }], { duration: 450, easing: ease });
    }
  }, [zoom]);

  function spotlight(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== "mouse" || reduceMotion()) return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(gridFrame.current);
    gridFrame.current = requestAnimationFrame(() => {
      const tiles = Array.from(grid.current?.children ?? [], (item) => ({ item: item as HTMLElement, rect: item.getBoundingClientRect() }));
      for (const { item, rect } of tiles) {
        const { x, y, scale, opacity } = tileMotion((rect.left + rect.width / 2 - clientX) / (rect.width + 6), (rect.top + rect.height / 2 - clientY) / (rect.height + 6));
        item.style.setProperty("--tile-transform", `translate(${x}px, ${y}px) scale(${scale})`);
        item.style.setProperty("--tile-opacity", String(opacity));
        item.style.zIndex = String(Math.round(scale * 100));
      }
    });
  }

  function resetGrid() {
    cancelAnimationFrame(gridFrame.current);
    for (const tile of Array.from(grid.current?.children ?? [])) {
      for (const name of ["--tile-transform", "--tile-opacity", "z-index"]) (tile as HTMLElement).style.removeProperty(name);
    }
  }

  function open(event: MouseEvent<HTMLAnchorElement>, albumId: string, position: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.current) return;
    event.preventDefault();
    const thumbnail = event.currentTarget;
    origin.current = thumbnail;
    openBounds.current = thumbnail.firstElementChild?.getBoundingClientRect() ?? thumbnail.getBoundingClientRect();
    categoryBounds.current = document.querySelector(`[data-gallery-category="${CSS.escape(filter ?? "all")}"] > span`)?.getBoundingClientRect() ?? null;
    resetGrid();
    setPreview(null);
    setSelection({ albumId, index: position, previous: position });
  }

  function move(next: number, position?: number) {
    if (!selection || zoom || dialog.current?.dataset.closing || next < 0 || next >= count) return;
    setBrowsed(true);
    dial.current?.style.setProperty("--angle", `${(position ?? next / Math.max(1, count - 1)) * 360}deg`);
    if (next !== index) setSelection({ ...selection, index: next, previous: index });
  }

  function changeZoom(value: 0 | 1 | 2) {
    if (dialog.current?.dataset.closing) return;
    if ((zoom === 0 || value === 0) && print.current) zoomBounds.current = print.current.getBoundingClientRect();
    setZoom(value);
  }

  function exitZoom() {
    changeZoom(0);
    zoomButton.current?.focus({ preventScroll: true });
  }

  function close() {
    const element = dialog.current;
    const frame = print.current;
    if (!element?.open || element.dataset.closing) return;
    const source = flight.current?.playState === "running" ? flight.current.effect?.getComputedTiming().progress : null;
    const currentFrame = source != null && frame ? {
      transform: getComputedStyle(frame).transform,
      clipPath: getComputedStyle(frame).clipPath,
    } : fullPrint;
    flight.current?.cancel();
    const thumbnail = grid.current?.querySelector<HTMLAnchorElement>(`[data-photo="${CSS.escape(photo?.id ?? "")}"]`);
    if (thumbnail) {
      thumbnail.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      origin.current = thumbnail;
    }
    if (!frame || !thumbnail || reduceMotion()) {
      element.close();
      return;
    }
    element.dataset.closing = "true";
    const target = frame.getBoundingClientRect();
    flight.current = frame.animate([currentFrame, croppedFlight(thumbnail.getBoundingClientRect(), target)], { duration: 400, easing: ease, fill: "forwards" });
    void flight.current.finished.then(() => element.close(), () => {});
  }

  return <div className={styles.index} onPointerMove={trackCursor} onPointerLeave={hideCursor}>
    <span className={styles.cursor} data-gallery-cursor aria-hidden="true" />
    <div className={styles.sheet}>
      <ul key={`${filter}-${seed}`} ref={grid} className={styles.contact} aria-label="Gallery photos" onPointerMove={spotlight} onPointerLeave={resetGrid}>
        {tiles.map(({ entry, position, image }, index) => <li key={image.id} style={thrown(index)} data-muted={preview !== null && preview !== entry.id ? "" : undefined}>
          <a href={fullSizeUrl(image.id)} data-photo={image.id} data-cursor="VIEW" className={styles.thumbnail} onClick={(event) => open(event, entry.id, position)}>
            <span className={styles.tile}><GalleryImage id={image.id} alt={image.alt_text} thumbnail /></span>
          </a>
        </li>)}
      </ul>
      {!sampled && total > tiles.length && <button type="button" className={styles.more} data-cursor="MORE" onClick={() => setLimit(limit + pageSize)}>Show more photos</button>}
    </div>
    <footer className={styles.indexFooter}>
      {albums.length > 1 ? <div className={styles.filters} role="group" aria-label="Filter by album" onPointerLeave={() => setPreview(null)}>
        {[{ id: null, title: "All photos" }, ...albums].map(({ id, title }) => <button key={id ?? "all"} data-cursor="BROWSE" type="button" aria-pressed={filter === id}
          onPointerEnter={() => setPreview(id)} onFocus={() => setPreview(id)} onBlur={() => setPreview(null)} onClick={() => { resetGrid(); if (filter && !id) setSeed(newSeed()); setFilter(id); setLimit(pageSize); window.scrollTo({ top: 0, behavior: "instant" }); }}>
          <span className={styles.category} data-gallery-category={id ?? "all"}>{title}<span /></span>
        </button>)}
      </div> : <Link href={`/gallery/${albums[0].id}`} data-cursor="BROWSE"><span className={styles.category} data-gallery-category="all">{albums[0].title}<span /></span></Link>}
      <p role="status">{tiles.length < total && `${tiles.length} of `}{total.toLocaleString("en")} {total === 1 ? "photo" : "photos"}</p>
    </footer>
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label="Album photo viewer"
      onPointerMove={(event) => { event.stopPropagation(); trackCursor(event); }}
      onPointerLeave={hideCursor}
      onCancel={(event) => { event.preventDefault(); if (zoom) exitZoom(); else close(); }}
      onClose={(event) => {
        delete event.currentTarget.dataset.closing;
        flight.current?.cancel();
        zoomBounds.current = null;
        setSelection(null);
        setZoom(0);
        origin.current?.focus({ preventScroll: true });
        origin.current = null;
      }}
      onKeyDown={(event) => {
        if (zoom || event.target instanceof HTMLInputElement || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        move(index + (event.key === "ArrowRight" ? 1 : -1));
      }}
    >
      {photo && album && <div className={styles.viewerLayout} data-zoom={zoom}>
        <span className={styles.cursor} data-gallery-cursor aria-hidden="true" />
        <header className={styles.viewerBar} inert={zoom > 0}>
          <button className={styles.indexButton} data-cursor="INDEX" type="button" onClick={close} aria-label="Back to photo index">
            <Mark />
          </button>
          <a href={fullSizeUrl(photo.id)} target="_blank" rel="noopener noreferrer">Full size</a>
        </header>
        <div className={styles.stage}>
          <div className={styles.print} ref={print}>
            <button
              ref={zoomButton} className={styles.zoom} type="button"
              data-cursor={zoom === 2 ? "ZOOM OUT" : "ZOOM IN"}
              aria-label={zoom === 2 ? "Zoom out" : zoom === 1 ? "Zoom to 2×" : "Zoom to full height"}
              onClick={(event) => {
                if (!suppressTap.current) {
                  if (zoom === 1) {
                    const rect = event.currentTarget.getBoundingClientRect();
                    const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
                    const y = event.detail ? (event.clientY - rect.top) / rect.height : .5;
                    event.currentTarget.style.setProperty("--zoom-anchor", `${x * 100}% ${y * 100}%`);
                  }
                  changeZoom(nextZoom(zoom));
                }
                suppressTap.current = false;
              }}
              onPointerDown={(event) => {
                suppressTap.current = false;
                if (!zoom && event.pointerType === "touch") {
                  touchStart.current = { x: event.clientX, y: event.clientY };
                  event.currentTarget.setPointerCapture(event.pointerId);
                }
              }}
              onPointerCancel={() => { touchStart.current = null; }}
              onPointerUp={(event) => {
                const start = touchStart.current;
                touchStart.current = null;
                if (!start) return;
                const dx = event.clientX - start.x;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
                  suppressTap.current = true;
                  move(index + (dx < 0 ? 1 : -1));
                }
              }}
            ><GalleryImage key={photo.id} id={photo.id} alt={photo.alt_text} /></button>
          </div>
        </div>
        {zoom > 0 && <button className={styles.exitZoom} type="button" onClick={exitZoom}>Exit zoom</button>}
        <footer className={styles.viewerFooter} inert={zoom > 0}>
          {count > 1 && <>
            <p className={styles.hint} data-used={browsed ? "" : undefined} aria-hidden={browsed}><span>Move along the ruler</span><span>Swipe the photo or tap to zoom</span></p>
            <PhotoRuler count={count} index={index} onBrowse={move} />
          </>}
          <div className={styles.viewerMeta}>
            <Link href={`/gallery/${album.id}`} data-cursor="BROWSE" onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) dialog.current?.close();
            }}><span className={styles.category}>{album.title}<span ref={categoryLine} /></span></Link>
            <div className={styles.steps}>
              {count > 1 && <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><path ref={dial} className={styles.dial} style={{ "--initial-angle": `${index / (count - 1) * 360}deg` } as CSSProperties} d="M12 13V5m-2 2 2-2 2 2" /></svg>}
              <button type="button" disabled={index === 0} onClick={() => move(index - 1)} aria-label="Previous photo"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m14 5-7 7 7 7" /></svg></button>
              <p role="status" aria-label={`${photo.alt_text}, photo ${index + 1} of ${count}`}>
                <span aria-hidden="true">{number(index + 1, count).split("").map((digit, i) => {
                  const previous = number((selection?.previous ?? index) + 1, count)[i];
                  return <span className={styles.digit} key={i}><span key={digit} data-roll={previous !== digit ? "" : undefined}>
                    {previous !== digit && <span>{previous}</span>}{digit}
                  </span></span>;
                })} / {number(count, count)}</span>
              </p>
              <button type="button" disabled={index === count - 1} onClick={() => move(index + 1)} aria-label="Next photo"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m10 5 7 7-7 7" /></svg></button>
            </div>
          </div>
        </footer>
      </div>}
    </dialog>
  </div>;
}
