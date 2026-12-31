"use client";

import { useEffect, useRef } from "react";

const noise = "<>/{}[]=+*#01_";

/** A short label that resolves from code symbols the first time it is seen. Assistive technology only ever gets the label. */
export function Decode({ children }: { children: string }) {
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = label.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const length = 260 + children.length * 32;
      const tick = (now: number) => {
        const settled = Math.floor(((now - start) / length) * children.length);
        element.dataset.noise = settled >= children.length ? "" : Array.from(children, (letter, index) =>
          index < settled || letter === " " ? letter : noise[Math.floor(now / 45 + index * 7) % noise.length]).join("");
        if (settled < children.length) frame = requestAnimationFrame(tick);
        else delete element.dataset.noise;
      };
      frame = requestAnimationFrame(tick);
    }, { rootMargin: "0px 0px -12% 0px" });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      delete element.dataset.noise;
    };
  }, [children]);

  // The symbols are drawn over the hidden label, so its width never changes.
  return <span ref={label} className="decode">{children}</span>;
}
