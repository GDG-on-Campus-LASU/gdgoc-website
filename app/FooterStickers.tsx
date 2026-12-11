"use client";

import { useEffect, useState, type ReactNode } from "react";

export function FooterStickers({ children }: { children: ReactNode }) {
  const [dropped, setDropped] = useState(false);

  useEffect(() => {
    const edge = document.getElementById("footer-reveal");
    if (!edge || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // The sticky footer sits behind the page; watch the edge that actually reveals it.
    function dropAtReveal() {
      if (edge && edge.getBoundingClientRect().top < innerHeight * 0.75) {
        setDropped(true);
        window.removeEventListener("scroll", dropAtReveal);
      }
    }

    window.addEventListener("scroll", dropAtReveal, { passive: true });
    const frame = requestAnimationFrame(dropAtReveal);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", dropAtReveal);
    };
  }, []);

  return <div className="footer-art" data-dropped={dropped} aria-hidden="true">{children}</div>;
}
