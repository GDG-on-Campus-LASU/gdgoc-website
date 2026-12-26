'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import type MatterNamespace from 'matter-js';
import styles from './StickerPile.module.css';
import GDGMark from './GDGMark';
import {
  Arches,
  Asterisk,
  CloudMark,
  CodeMark,
  Globe,
  PeopleMark,
  PhoneMark,
  Squiggle,
  WindowMark,
} from './Doodles';

/**
 * A heap of stickers that falls to the floor of the footer and piles up.
 *
 * Real rigid-body physics (matter-js) rather than a scripted animation, so
 * the stickers collide, stack and roll off one another and no two drops
 * look the same. The engine is loaded on demand, only once the footer is
 * about to play, so it never weighs on the first paint.
 *
 * `active` is owned by the footer: it flips true when the pile's area is
 * uncovered and back to false once it is covered again. Each flip to true
 * builds a fresh world, so scrolling away and back drops them again.
 */

type Kind = 'disc' | 'gdg' | 'ship';

interface Sticker {
  kind: Kind;
  bg: string;
  art?: ReactNode;
}

/* Soft plates carry an outlined icon; the bright discs are plain colour,
   which is what makes the heap read as a pile and not a icon grid. */
const stickers: Sticker[] = [
  { kind: 'gdg', bg: '#fff', art: <GDGMark size={64} /> },
  { kind: 'ship', bg: 'var(--poster-green)', art: 'Ship it!' },
  { kind: 'disc', bg: 'var(--paper)', art: <Asterisk /> },
  { kind: 'disc', bg: 'var(--sun)' },
  { kind: 'disc', bg: 'var(--poster-blue)', art: <CodeMark /> },
  { kind: 'disc', bg: 'var(--poster-pink)', art: <Globe /> },
  { kind: 'disc', bg: '#75c7ff' },
  { kind: 'disc', bg: 'var(--poster-green)', art: <CloudMark /> },
  { kind: 'disc', bg: 'var(--poster-pink)', art: <WindowMark /> },
  { kind: 'disc', bg: '#7bd88f' },
  { kind: 'disc', bg: 'var(--paper)', art: <PeopleMark /> },
  { kind: 'disc', bg: 'var(--poster-blue)', art: <Squiggle /> },
  { kind: 'disc', bg: '#f083ad' },
  { kind: 'disc', bg: 'var(--poster-green)', art: <PhoneMark /> },
  { kind: 'disc', bg: 'var(--paper)', art: <Arches /> },
  { kind: 'disc', bg: 'var(--poster-periwinkle)' },
];

const MAX_ITEMS = 34;
const TIMESTEP = 1000 / 60;

/** Which sticker sits at slot `i`. The list repeats once it runs out. */
const stickerAt = (i: number) => stickers[i % stickers.length];

interface PileProps {
  active: boolean;
  /** The element the stickers land on: they rest on its top edge. */
  floorRef: RefObject<HTMLElement | null>;
}

export default function StickerPile({ active, floorRef }: PileProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [box, setBox] = useState({ width: 0, floor: 0 });

  /* Track the layer's width and where the floor is. Re-measured whenever
     either moves (a window resize, a heading wrapping onto a second line),
     and the world is rebuilt to match. */
  useEffect(() => {
    const layer = layerRef.current;
    const floor = floorRef.current;
    if (!layer || !floor) return;

    const measure = () => {
      const width = Math.round(layer.clientWidth);
      const floorY = Math.round(floor.offsetTop);
      setBox((prev) => (prev.width === width && prev.floor === floorY ? prev : { width, floor: floorY }));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(layer);
    observer.observe(floor);
    return () => observer.disconnect();
  }, [floorRef]);

  useEffect(() => {
    const items = itemRefs.current.filter((el): el is HTMLDivElement => el !== null);

    const hideAll = () => items.forEach((el) => (el.style.visibility = 'hidden'));

    if (!active || box.width === 0 || box.floor === 0) {
      hideAll();
      return;
    }

    let cancelled = false;
    let frame = 0;
    let teardown: (() => void) | undefined;

    void import('matter-js').then((mod) => {
      if (cancelled) return;

      const Matter = (mod.default ?? mod) as typeof MatterNamespace;
      const { Engine, Bodies, Body, Composite } = Matter;
      const { width, floor } = box;

      const engine = Engine.create({ enableSleeping: true });
      engine.gravity.y = 1.5;
      // A little extra solver work keeps a tall heap from sinking into itself.
      engine.positionIterations = 8;
      engine.velocityIterations = 6;

      // Walls reach far above the footer so nothing launched upward escapes.
      const wall = { isStatic: true, friction: 0.5 };
      Composite.add(engine.world, [
        Bodies.rectangle(width / 2, floor + 100, width * 3, 200, wall),
        Bodies.rectangle(-50, floor - 1500, 100, 3200, wall),
        Bodies.rectangle(width + 50, floor - 1500, 100, 3200, wall),
      ]);

      const baseRadius = Math.min(50, Math.max(30, width * 0.031));
      // Enough to cover the floor about two deep, whatever the width.
      const count = Math.min(MAX_ITEMS, Math.max(14, Math.round(width / 62)));
      const sizeSteps = [1, 0.82, 1.16, 0.92, 1.06];

      const columns = Math.max(3, Math.floor(width / (baseRadius * 2.3)));
      const rowGap = baseRadius * 2.1;

      const placed = items.map((el, i) => {
        if (i >= count) {
          el.style.display = 'none';
          return null;
        }

        const sticker = stickerAt(i);
        const scale = sizeSteps[i % sizeSteps.length];
        const radius = baseRadius * scale;

        const w = sticker.kind === 'disc' ? radius * 2 : sticker.kind === 'gdg' ? radius * 3.5 : radius * 4.4;
        const h = sticker.kind === 'disc' ? radius * 2 : radius * 1.9;

        // A loose grid above the footer, so the heap rains down in rows
        // rather than every sticker starting on the same spot.
        const column = i % columns;
        const row = Math.floor(i / columns);
        const x = ((column + 0.5) / columns) * width + (Math.random() - 0.5) * baseRadius * 0.6;
        const y = -baseRadius - row * rowGap - Math.random() * baseRadius;

        const options = {
          restitution: 0.42,
          friction: 0.4,
          frictionStatic: 0.7,
          frictionAir: 0.008,
          angle: (Math.random() - 0.5) * Math.PI,
          sleepThreshold: 40,
          slop: 0.04,
        };

        const body =
          sticker.kind === 'disc'
            ? Bodies.circle(x, y, radius, options)
            : Bodies.rectangle(x, y, w, h, { ...options, chamfer: { radius: h / 2 } });

        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.14);
        Composite.add(engine.world, body);

        el.style.display = '';
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
        if (sticker.kind === 'ship') el.style.fontSize = `${radius * 0.62}px`;

        return { el, body, w, h };
      });

      const live = placed.filter((p): p is NonNullable<typeof p> => p !== null);

      const draw = () => {
        for (const { el, body, w, h } of live) {
          el.style.transform = `translate3d(${body.position.x - w / 2}px, ${body.position.y - h / 2}px, 0) rotate(${body.angle}rad)`;
        }
      };

      draw();
      items.forEach((el) => (el.style.visibility = 'visible'));

      const prefersStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersStill) {
        // Settle it off-screen and show the finished heap, no motion.
        for (let i = 0; i < 480; i += 1) Engine.update(engine, TIMESTEP);
        draw();
      } else {
        let last = performance.now();
        let carry = 0;
        let elapsed = 0;

        const tick = (now: number) => {
          // Fixed 60Hz steps so a 120Hz display does not run the drop twice
          // as fast. Capped so a backgrounded tab does not explode on return.
          carry = Math.min(carry + (now - last), TIMESTEP * 4);
          last = now;

          while (carry >= TIMESTEP) {
            Engine.update(engine, TIMESTEP);
            carry -= TIMESTEP;
            elapsed += TIMESTEP;
          }

          draw();

          const settled = live.every(({ body }) => body.isSleeping);
          if (!settled && elapsed < 9000) frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);
      }

      teardown = () => {
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      };
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      teardown?.();
    };
  }, [active, box]);

  return (
    <div ref={layerRef} className={styles.layer} aria-hidden="true">
      {Array.from({ length: MAX_ITEMS }).map((_, i) => {
        const sticker = stickerAt(i);
        return (
          <div
            key={i}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className={`${styles.item} ${sticker.kind === 'ship' ? styles.ship : ''} ${sticker.kind === 'gdg' ? styles.gdg : ''}`}
            style={{ '--bg': sticker.bg } as CSSProperties}
          >
            {sticker.art}
          </div>
        );
      })}
    </div>
  );
}
