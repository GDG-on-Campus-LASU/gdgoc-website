import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import builtInCommunity from "../community/members.json";
import { pastEvents } from "../data/past-events";
import type { GdgEvent } from "./api/types";
import { readEvents, readPosts } from "./chapter-api";
import { lagosToday } from "./chapter-content";
import { contentStore } from "./content-store";
import { chapterEventLinks, eventFromPage, memberCount, mergeEvents, tidyEvents } from "./gdg-events";
import type { Community } from "./member-names";

const chapterPage = "https://gdg.community.dev/gdg-on-campus-lagos-state-university-ojo-nigeria/";
/** The pause that site's robots.txt asks for between requests. It also rules out /api/, so only public pages are read. */
const CRAWL_DELAY_MS = 2_000;

type Synced = { gdg_events: GdgEvent[]; members: Community; member_count: number };
export type SyncedKey = keyof Synced;

async function load(key: SyncedKey) {
  const result = await contentStore()?.from("synced_content").select("value,updated_at").eq("key", key).maybeSingle();
  // PGRST205: the table is not deployed yet, so nothing has been synced.
  if (!result || result.error?.code === "PGRST205") return null;
  if (result.error) throw new Error(`Could not read ${key}`);
  return result.data;
}

// A failed read throws, so it is never cached.
async function readCached(key: SyncedKey) {
  "use cache: remote";
  cacheTag(`synced-${key}`);
  cacheLife({ stale: 300, revalidate: 3600, expire: 604_800 });
  return (await load(key))?.value ?? null;
}

async function readSynced<K extends SyncedKey>(key: K) {
  return await readCached(key).catch(() => null) as Synced[K] | null;
}

export async function readCommunity(): Promise<Community> {
  const [community, count] = await Promise.all([readSynced("members"), readSynced("member_count")]);
  const { total, members } = community ?? builtInCommunity as Community;
  return { total: count ?? total, members };
}

/** The chapter's own events, plus those on its GDG page. "failed" means the chapter's own could not be read. */
export async function readAllEvents() {
  const [own, posts, synced] = await Promise.all([readEvents(), readPosts(), readSynced("gdg_events")]);
  return { failed: own === null, events: mergeEvents([...tidyEvents(own ?? [], posts), ...pastEvents], synced ?? []) };
}

/** When each kind was last updated, for admins. Null means never. */
export async function syncTimes() {
  const [events, members] = await Promise.all((["gdg_events", "members"] as const).map((key) => load(key).then((row) => row?.updated_at ?? null, () => null)));
  return { events, members };
}

export async function saveSynced<K extends SyncedKey>(key: K, value: Synced[K]) {
  const result = await contentStore()?.from("synced_content").upsert({ key, value, updated_at: new Date().toISOString() });
  return Boolean(result && !result.error);
}

async function page(url: string) {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20_000), headers: { Accept: "text/html" } });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GDG page returned ${response.status}`);
  return response.text();
}

/** Copies the member total, and new and upcoming events, from the chapter's public GDG page. Finished ones already saved are kept as they are. */
export async function syncGdgPage(): Promise<"synced" | "unreadable" | "unsaved"> {
  let saved: GdgEvent[];
  try {
    saved = ((await load("gdg_events"))?.value ?? []) as GdgEvent[];
  } catch {
    return "unsaved";
  }
  try {
    const listing = await page(chapterPage);
    const count = listing && memberCount(listing);
    if (count && !await saveSynced("member_count", count)) return "unsaved";
    const links = listing ? chapterEventLinks(listing) : [];
    // The page always lists recent events, so none at all means its layout changed.
    if (!links.length) return "unreadable";
    const today = lagosToday();
    const events = new Map(saved.map((event) => [event.cta.href, event]));
    const finished = new Set([...pastEvents, ...saved].filter((event) => (event.endDate ?? event.startDate!) < today).map((event) => event.cta.href));
    for (const href of new Set([...links, ...events.keys()])) {
      if (finished.has(href)) continue;
      await new Promise((resolve) => setTimeout(resolve, CRAWL_DELAY_MS));
      const html = await page(href);
      const event = html === null ? "cancelled" : eventFromPage(html, href);
      if (event === "cancelled") events.delete(href);
      else if (event) events.set(href, event);
    }
    return await saveSynced("gdg_events", [...events.values()]) ? "synced" : "unsaved";
  } catch {
    return "unreadable";
  }
}
