"use client";

import { useEffect } from "react";

const buttons = ".button, .btn-primary, .btn-outline, .btn-primary-cream, .nav-join";
const colors = ["#4285f4", "#ea4335", "#f9ab00", "#34a853"];
const shapes = ["</>", "{ }", "●", "■", "●", "//", "■", "●", "▲", "●", "■", "▲"];

/** Throws a few small shapes out from a point, then removes them. */
function burst(x: number, y: number) {
  const layer = document.createElement("div");
  layer.className = "burst";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);
  const flights = shapes.map((shape, index) => {
    const bit = document.createElement("span");
    bit.textContent = shape;
    bit.style.color = colors[index % colors.length];
    bit.style.left = `${x}px`;
    bit.style.top = `${y}px`;
    layer.append(bit);
    const angle = (index / shapes.length) * Math.PI * 2 + Math.random() * 0.5;
    const reach = 80 + Math.random() * 60;
    const across = Math.cos(angle) * reach;
    const up = Math.sin(angle) * reach - 40;
    return bit.animate([
      { transform: "translate(-50%, -50%) scale(.3)", opacity: 1, easing: "cubic-bezier(.1, .8, .3, 1)" },
      { transform: `translate(calc(-50% + ${across}px), calc(-50% + ${up}px)) rotate(${across * 2}deg) scale(1)`, opacity: 1, offset: 0.55, easing: "ease-in" },
      { transform: `translate(calc(-50% + ${across * 1.25}px), calc(-50% + ${up + 90}px)) rotate(${across * 4}deg) scale(.7)`, opacity: 0 },
    ], { duration: 950, fill: "both" }).finished;
  });
  void Promise.allSettled(flights).then(() => layer.remove());
}

/** Reactions to the pointer that CSS can't do alone. Everything still works, just without them, if this never runs. */
export function Playful() {
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let pulled: HTMLElement | null = null;
    let frame = 0;
    let latest: PointerEvent | null = null;
    let settle = 0;
    let lit: HTMLElement | null = null;

    function release() {
      pulled?.style.removeProperty("translate");
      pulled = null;
    }

    function leave() {
      release();
      unlight();
    }

    function scatterStickers(x: number, y: number) {
      for (const sticker of document.querySelectorAll<HTMLElement>(".footer-sticker")) {
        const box = sticker.getBoundingClientRect();
        if (!box.width) continue;
        // Measured from where the sticker rests, not where it has fled to, so it doesn't jitter.
        const awayX = box.x + box.width / 2 - Number(sticker.dataset.dx ?? 0) - x;
        const awayY = box.y + box.height / 2 - Number(sticker.dataset.dy ?? 0) - y;
        const distance = Math.hypot(awayX, awayY) || 1;
        const push = Math.max(0, 1 - distance / 120) * 46;
        const dx = Math.round((awayX / distance) * push);
        const dy = Math.round((awayY / distance) * push);
        sticker.dataset.dx = String(dx);
        sticker.dataset.dy = String(dy);
        sticker.style.setProperty("--dx", `${dx}px`);
        sticker.style.setProperty("--dy", `${dy}px`);
      }
    }

    // Lights the dots of the section under the pointer, or the campus drawing behind the homepage headline.
    function light(target: Element, x: number, y: number) {
      const section = target.closest<HTMLElement>(":has(> .grid-light), .hero");
      const next = section?.querySelector<HTMLElement>(":scope > .grid-light") ?? section;
      if (next !== lit) unlight();
      if (!next) return;
      lit = next;
      const box = next.getBoundingClientRect();
      next.style.setProperty("--px", `${Math.round(x - box.x)}px`);
      next.style.setProperty("--py", `${Math.round(y - box.y)}px`);
      next.dataset.live = "";
    }

    function unlight() {
      if (lit) delete lit.dataset.live;
      lit = null;
    }

    /** A ring runs out through the dots from where they were pressed. */
    function ripple(target: Element, x: number, y: number) {
      const grid = target.closest(":has(> .grid-light)")?.querySelector(":scope > .grid-light");
      if (!grid) return;
      const box = grid.getBoundingClientRect();
      const ring = document.createElement("span");
      ring.className = "grid-ripple";
      ring.style.setProperty("--px", `${x - box.x}px`);
      ring.style.setProperty("--py", `${y - box.y}px`);
      grid.append(ring);
      void ring.animate([{ "--ring": "0px", opacity: 1 }, { "--ring": "760px", opacity: 0 }] as Keyframe[], { duration: 1300, easing: "cubic-bezier(.2, .6, .4, 1)", fill: "both" })
        .finished.then(() => ring.remove(), () => ring.remove());
    }

    function react() {
      frame = 0;
      const event = latest;
      if (!event || !(event.target instanceof Element)) return;

      light(event.target, event.clientX, event.clientY);

      // Buttons lean towards the pointer.
      const button = event.target.closest<HTMLElement>(buttons);
      if (button !== pulled) release();
      if (button) {
        pulled = button;
        const box = button.getBoundingClientRect();
        const [offX, offY] = button.style.translate.split(" ").map(parseFloat);
        const x = event.clientX - (box.x - (offX || 0) + box.width / 2);
        const y = event.clientY - (box.y - (offY || 0) + box.height / 2);
        button.style.translate = `${Math.round(x * 0.1)}px ${Math.round(y * 0.18)}px`;
      }

      // The hero's layers shift by different amounts, which gives them depth.
      const hero = event.target.closest<HTMLElement>(".hero");
      if (hero) {
        hero.style.setProperty("--mx", (event.clientX / innerWidth - 0.5).toFixed(3));
        hero.style.setProperty("--my", (event.clientY / innerHeight - 0.5).toFixed(3));
      }

      if (event.target.closest(".footer")) scatterStickers(event.clientX, event.clientY);
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType !== "mouse" || calm.matches) return;
      latest = event;
      frame ||= requestAnimationFrame(react);
    }

    function onClick(event: MouseEvent) {
      if (calm.matches || !(event.target instanceof Element)) return;
      if (event.detail) ripple(event.target, event.clientX, event.clientY);
      const button = event.target.closest<HTMLElement>(buttons);
      if (button) {
        // Pressing Enter clicks without a pointer position, so start from the button's middle.
        const box = button.getBoundingClientRect();
        burst(event.detail ? event.clientX : box.x + box.width / 2, event.detail ? event.clientY : box.y + box.height / 2);
      }
      if (event.target.closest(".footer")) {
        scatterStickers(event.clientX, event.clientY);
        clearTimeout(settle);
        settle = window.setTimeout(() => scatterStickers(-9999, -9999), 700);
      }
    }

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      release();
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
