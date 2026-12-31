"use client";

import { useEffect, useRef, useState } from "react";
import { Picture } from "./Picture";
import type { BlogPicture } from "./pictures";
import styles from "./pictures.module.css";

const ease = "cubic-bezier(.2, 1, .3, 1)";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One picture fills the screen, then shrinks into a wall of them as the page scrolls. Any of them opens larger. */
export function PictureStory({ pictures }: { pictures: BlogPicture[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);

  // The page is kept when someone leaves it, so an open picture would still be there on return.
  useEffect(() => {
    const box = dialog.current;
    return () => box?.close();
  }, []);

  function show(index: number, tile: HTMLElement) {
    setCurrent(index);
    setOpen(true);
    dialog.current!.showModal();
    if (calm()) return;
    // Grows out of the tile that was pressed.
    const from = tile.getBoundingClientRect();
    const to = shown.current!.getBoundingClientRect();
    shown.current!.animate([{
      transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${Math.max(from.width / to.width, from.height / to.height)})`,
    }, { transform: "none" }], { duration: 480, easing: ease });
  }

  function move(step: number) {
    let next = current;
    do next = (next + step + pictures.length) % pictures.length; while (missing.includes(pictures[next].src) && next !== current);
    setCurrent(next);
    if (!calm()) shown.current!.animate([{ transform: `translateX(${step * 90}px) rotate(${step * 2}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: ease });
  }

  return <>
    <div className={styles.story}>
      <ul className={styles.stage}>
        {pictures.map((picture, index) => !missing.includes(picture.src) && <li key={picture.src}>
          <button type="button" aria-label={`Open picture ${index + 1} of ${pictures.length}: ${picture.alt || "no description"}`} onClick={(event) => show(index, event.currentTarget)}>
            <Picture src={picture.src} alt="" sizes={index ? "(max-width: 700px) 50vw, 30vw" : "100vw"} onMissing={() => setMissing((list) => [...list, picture.src])} />
          </button>
        </li>)}
      </ul>
    </div>
    <dialog ref={dialog} className={styles.viewer} aria-label="Article pictures" onClose={() => setOpen(false)}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      onKeyDown={(event) => { if (event.key === "ArrowRight") move(1); else if (event.key === "ArrowLeft") move(-1); }}>
      <div ref={shown} className={styles.shown}>
        {open && <Picture key={pictures[current].src} src={pictures[current].src} alt={pictures[current].alt} sizes="100vw" eager />}
      </div>
      <div className={styles.controls}>
        <button type="button" onClick={() => move(-1)} aria-label="Previous picture">←</button>
        <p aria-live="polite">{current + 1} / {pictures.length}</p>
        <button type="button" onClick={() => move(1)} aria-label="Next picture">→</button>
        <button type="button" onClick={() => dialog.current!.close()}>Close</button>
      </div>
    </dialog>
  </>;
}
