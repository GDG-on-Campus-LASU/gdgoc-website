"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Body } from "matter-js";
import styles from "./community.module.css";

/** A short name and the number of events that person registered for. */
export type Member = [name: string, events: number];

const DROP_EVERY_MS = 240;
const HOLD_FULL_MS = 6_000;
/** The share of the space below the text that stickers may cover before the pile clears. */
const FULL = 0.5;
const STILL_COUNT = 60;

const tiers = [
  { from: 10, label: "10 or more events" },
  { from: 5, label: "5 to 9" },
  { from: 2, label: "2 to 4" },
  { from: 1, label: "1 event" },
];
const tierOf = (events: number) => tiers.findIndex(({ from }) => events >= from);
const eventsLabel = (events: number) => `${events} ${events === 1 ? "event" : "events"}`;
const searchKey = (value: string) => value.toLowerCase().replace(/[^\p{L}]/gu, "");

const motionQuery = "(prefers-reduced-motion: reduce)";
function watchMotion(listener: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

function shuffled<T>(list: readonly T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Deals everyone in a random order, with a busier member every sixth sticker so each pile has some big ones. */
function dealer(members: readonly Member[]) {
  const piles = [members.filter(([, events]) => events < 5), members.filter(([, events]) => events >= 5)];
  const decks: Member[][] = [[], []];
  let dealt = 0;
  return () => {
    const wanted = ++dealt % 6 === 0 ? 1 : 0;
    const from = piles[wanted].length ? wanted : 1 - wanted;
    if (!decks[from].length) decks[from] = shuffled(piles[from]);
    return decks[from].pop()!;
  };
}

function makeSticker([name, events]: Member, picked = false) {
  const sticker = document.createElement("div");
  sticker.className = styles.sticker;
  sticker.dataset.tier = String(tierOf(events));
  if (picked) sticker.dataset.picked = "";
  const count = document.createElement("span");
  count.textContent = String(events);
  sticker.append(name, count);
  return sticker;
}

type Stage = { drop: (member: Member) => void; next?: () => void };

export function NameDrop({ total, members }: { total: number; members: Member[] }) {
  const still = useSyncExternalStore(watchMotion, () => window.matchMedia(motionQuery).matches, () => false);
  const [paused, setPaused] = useState(false);
  const [search, setSearch] = useState("");
  const [dropped, setDropped] = useState("");
  const pausedRef = useRef(false);
  const heroRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const searchId = useId();

  useEffect(() => { pausedRef.current = paused; }, [paused]);

  useEffect(() => {
    const counter = counterRef.current;
    if (still || !counter) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, Math.max(0, now - start) / 1_800);
      counter.textContent = Math.round(total * (1 - (1 - progress) ** 4)).toLocaleString("en-NG");
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [still, total]);

  useEffect(() => {
    const hero = heroRef.current, copy = copyRef.current, layer = layerRef.current;
    if (!hero || !copy || !layer) return;
    const deal = dealer(members);

    if (still) {
      const next = () => layer.replaceChildren(...Array.from({ length: Math.min(STILL_COUNT, members.length) }, () => makeSticker(deal())));
      next();
      stageRef.current = { next, drop: (member) => layer.prepend(makeSticker(member, true)) };
      return () => { stageRef.current = null; layer.replaceChildren(); };
    }

    let stop = () => {};
    let cancelled = false;
    void import("matter-js").then(({ default: Matter }) => {
      if (cancelled) return;
      const { Bodies, Body: Bodily, Composite, Engine } = Matter;
      const engine = Engine.create({ enableSleeping: true });
      const stickers = new Map<Body, HTMLElement>();
      let width = 0, height = 0, room = 0, covered = 0, sinceDrop = DROP_EVERY_MS, fullFor = 0;
      let floor: Body | null = null;
      let edges: Body[] = [];
      let waiting: Member[] = [];

      const remove = (body: Body) => {
        stickers.get(body)?.remove();
        stickers.delete(body);
        Composite.remove(engine.world, body);
      };

      function layOut() {
        for (const body of [...stickers.keys()]) remove(body);
        Composite.remove(engine.world, edges);
        if (floor) Composite.remove(engine.world, floor);
        ({ width, height } = { width: hero!.clientWidth, height: hero!.clientHeight });
        room = width * Math.max(160, height - copy!.offsetTop - copy!.offsetHeight) * FULL;
        covered = 0;
        const fixed = { isStatic: true };
        edges = [-50, width + 50].map((x) => Bodies.rectangle(x, 0, 100, height * 6, fixed));
        floor = Bodies.rectangle(width / 2, height + 50, width + 400, 100, fixed);
        Composite.add(engine.world, [...edges, floor]);
      }

      function drop(member: Member, picked = false) {
        const element = makeSticker(member, picked);
        layer!.append(element);
        const w = element.offsetWidth, h = element.offsetHeight;
        const x = picked ? width / 2 : w / 2 + Math.random() * Math.max(0, width - w);
        const body = Bodies.rectangle(x, -h, w, h, {
          angle: (Math.random() - 0.5) * 0.7, chamfer: { radius: h / 2 - 1 }, restitution: 0.35, friction: 0.4, frictionAir: 0.012,
        });
        stickers.set(body, element);
        Composite.add(engine.world, body);
        covered += w * h;
      }

      function toss(event: PointerEvent) {
        const element = (event.target as Element).closest?.(`.${styles.sticker}`);
        const body = [...stickers].find(([, value]) => value === element)?.[0];
        if (!body) return;
        Matter.Sleeping.set(body, false);
        Bodily.setVelocity(body, { x: (Math.random() - 0.5) * 12, y: -16 });
        Bodily.setAngularVelocity(body, (Math.random() - 0.5) * 0.3);
      }

      function step(ms: number) {
        if (!floor) {
          // The floor is open: wait for the pile to fall out before starting the next one.
          for (const body of [...stickers.keys()]) if (body.position.y > height + 120) remove(body);
          if (!stickers.size) {
            layOut();
            for (const member of waiting) drop(member, true);
            waiting = [];
          }
        } else if (covered >= room) {
          fullFor += ms;
          if (fullFor > HOLD_FULL_MS) {
            Composite.remove(engine.world, floor);
            floor = null;
            fullFor = 0;
            for (const body of stickers.keys()) Matter.Sleeping.set(body, false);
          }
        } else {
          sinceDrop += ms;
          if (sinceDrop >= DROP_EVERY_MS) { sinceDrop = 0; drop(deal()); }
        }
        Engine.update(engine, ms);
        for (const [body, element] of stickers) {
          element.style.transform = `translate(${body.position.x}px, ${body.position.y}px) translate(-50%, -50%) rotate(${body.angle}rad)`;
        }
      }

      let frame = 0, last = 0, visible = true;
      const tick = (now: number) => {
        // Fixed steps keep the fall the same on fast and slow screens.
        const elapsed = Math.min(50, now - last);
        if (elapsed >= 1000 / 61) {
          last = now;
          if (!pausedRef.current) for (let left = elapsed; left > 1; left -= 1000 / 60) step(1000 / 60);
        }
        frame = requestAnimationFrame(tick);
      };
      const seen = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting === visible && frame) return;
        visible = entry.isIntersecting;
        cancelAnimationFrame(frame);
        frame = 0;
        if (visible) { last = performance.now(); frame = requestAnimationFrame(tick); }
      });
      // Phones resize the page as their address bar hides, so only a new width starts over.
      const sized = new ResizeObserver(() => { if (hero.clientWidth !== width) layOut(); });

      layOut();
      seen.observe(hero);
      sized.observe(hero);
      layer.addEventListener("pointerdown", toss);
      stageRef.current = {
        drop: (member) => {
          // A chosen name gets its full time on screen, even if the pile was about to clear.
          fullFor = 0;
          if (floor) drop(member, true);
          else waiting.push(member);
        },
      };
      stop = () => {
        cancelAnimationFrame(frame);
        seen.disconnect();
        sized.disconnect();
        layer.removeEventListener("pointerdown", toss);
        stageRef.current = null;
        Engine.clear(engine);
        layer.replaceChildren();
      };
    });
    return () => { cancelled = true; stop(); };
  }, [members, still]);

  const key = searchKey(search);
  const matches = useMemo(() => {
    if (key.length < 2) return [];
    const found = members.filter(([name]) => searchKey(name).startsWith(key));
    // People who share a short name and a count look the same, so one button stands for them.
    return [...new Map(found.map((member) => [member.join(), member])).values()].slice(0, 6);
  }, [key, members]);

  function choose(member: Member) {
    setPaused(false);
    pausedRef.current = false;
    stageRef.current?.drop(member);
    setDropped(`${member[0]} dropped in: ${eventsLabel(member[1])} registered.`);
    setSearch("");
  }

  return (
    <section ref={heroRef} className={styles.hero} data-still={still ? "" : undefined} aria-labelledby="community-title">
      <div ref={copyRef} className={styles.copy}>
        <h1 id="community-title">
          <span className="sr-only">{total.toLocaleString("en-NG")}</span>
          <span ref={counterRef} aria-hidden="true">{total.toLocaleString("en-NG")}</span>
          {" "}of us, and counting.
        </h1>
        <p>Meet the members signing up for our events. Find your name and drop it in.</p>
        <div className={styles.controls}>
          <form className={styles.search} role="search" onSubmit={(event) => { event.preventDefault(); if (matches[0]) choose(matches[0]); }}>
            <label className="sr-only" htmlFor={searchId}>Find your first name</label>
            <input id={searchId} type="search" autoComplete="off" placeholder="Your first name" value={search} onChange={(event) => { setSearch(event.target.value); setDropped(""); }} />
            {key.length > 1 && <div className={styles.matches}>
              {matches.map((member) => <button key={member.join()} type="button" onClick={() => choose(member)}><strong>{member[0]}</strong> {eventsLabel(member[1])}</button>)}
              {!matches.length && <p>No match. Only members who have registered for an event are here.</p>}
            </div>}
          </form>
          {still
            ? <button type="button" className={styles.pause} onClick={() => stageRef.current?.next?.()}>Show more names</button>
            : <button type="button" className={styles.pause} onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>}
        </div>
        <ul className={styles.key} aria-label="Sticker colours by events registered">
          {tiers.toReversed().map(({ from, label }) => <li key={from}><span data-tier={tierOf(from)} />{label}</li>)}
        </ul>
        <p className="sr-only" role="status">{dropped}</p>
      </div>
      <div ref={layerRef} className={styles.layer} aria-hidden="true" />
    </section>
  );
}
