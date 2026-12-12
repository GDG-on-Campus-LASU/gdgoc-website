import { useRef } from "react";
import { rulerIndex, tickScale } from "./gallery-motion";
import styles from "./gallery.module.css";

const ticks = 101;

export function PhotoRuler({ count, index, onBrowse }: { count: number; index: number; onBrowse: (index: number, position?: number) => void }) {
  const scale = useRef<HTMLDivElement>(null);
  const previous = useRef(-20);

  function wave(center: number) {
    const marks = scale.current?.children;
    if (!marks) return;
    for (const middle of [previous.current, center]) {
      for (let i = Math.max(0, Math.ceil(middle - 9)); i <= Math.min(ticks - 1, Math.floor(middle + 9)); i++) {
        (marks[i] as HTMLElement).style.transform = `scaleY(${tickScale(i - center)})`;
      }
    }
    previous.current = center;
  }

  return <div className={styles.rulerTrack} data-cursor="BROWSE" onPointerLeave={() => wave(-20)}>
    <div ref={scale} className={styles.ticks} aria-hidden="true">
      {Array.from({ length: ticks }, (_, i) => <span key={i} style={{ animationDelay: `${i * 2}ms` }}><i /></span>)}
    </div>
    <input
      type="range"
      className={styles.ruler}
      min={1}
      max={count}
      value={index + 1}
      aria-label="Photo position"
      onChange={(event) => onBrowse(event.currentTarget.valueAsNumber - 1)}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || event.buttons) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const position = Math.max(0, Math.min(1, (event.clientX - rect.left - 5) / (rect.width - 10)));
        wave(position * (ticks - 1));
        onBrowse(rulerIndex(position, count), position);
      }}
    />
  </div>;
}
