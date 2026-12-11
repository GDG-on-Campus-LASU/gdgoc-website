"use client";

import { useRef, type ReactNode } from "react";

export function TopicRail({ children, chapter }: { children: ReactNode; chapter: string }) {
  const rail = useRef<HTMLUListElement>(null);

  function advance(direction: -1 | 1) {
    const list = rail.current;
    const first = list?.querySelector<HTMLElement>("li");
    const second = first?.nextElementSibling as HTMLElement | null | undefined;
    if (list && first && second) {
      list.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
    }
  }

  return (
    <>
      <div className="topic-rail-frame">
        <ul className="topic-rail" id="topics" aria-label="Topics to explore" ref={rail}>{children}</ul>
      </div>
      <div className="section-inner rail-controls">
        <div className="rail-arrows">
          <button type="button" aria-label="Previous topic" aria-controls="topics" onClick={() => advance(-1)}><span aria-hidden="true">←</span></button>
          <button type="button" aria-label="Next topic" aria-controls="topics" onClick={() => advance(1)}><span aria-hidden="true">→</span></button>
        </div>
        <a className="button" href={chapter}>Explore the chapter</a>
      </div>
    </>
  );
}
