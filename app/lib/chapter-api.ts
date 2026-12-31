import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import type { EventListResponse, GdgEvent, Post, PostListResponse, PostMeta, PostResponse, TeamListResponse, TeamMember, TenureSettings } from "./api/types";

const base = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");
// The API has been seen taking over ten seconds after an idle period.
const TIMEOUT_MS = 20_000;

// Remote rather than in-memory: these reads happen at request time, where a serverless instance keeps no memory between visits.
// A failed request throws, so failures are never cached.
async function read<T>(path: string, tag: string): Promise<T | null> {
  "use cache: remote";
  cacheTag(tag);
  // Fresh every five minutes; a day-old copy still beats an error page while the API is down.
  cacheLife({ stale: 300, revalidate: 300, expire: 86_400 });
  const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: "application/json" } });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Chapter API returned ${response.status}`);
  return await response.json() as T;
}

/** Null means the API could not be read, which pages must show differently from an empty list. */
async function attempt<T>(load: () => Promise<T | null>): Promise<T | null> {
  if (!base) return null;
  try {
    return await load();
  } catch {
    return null;
  }
}

export async function readTeam(tenure?: string): Promise<TeamMember[] | null> {
  const query = tenure ? `?tenure=${encodeURIComponent(tenure)}` : "";
  return (await attempt(() => read<TeamListResponse>(`/team${query}`, "team")))?.members ?? null;
}

export async function readTenures(): Promise<TenureSettings | null> {
  return attempt(() => read<TenureSettings>("/tenure", "team"));
}

export async function readEvents(): Promise<GdgEvent[] | null> {
  return (await attempt(() => read<EventListResponse>("/events", "events")))?.events ?? null;
}

export async function readPosts(): Promise<PostMeta[] | null> {
  return (await attempt(() => read<PostListResponse>("/posts", "blog")))?.posts ?? null;
}

export async function readPost(slug: string): Promise<{ status: "found"; post: Post } | { status: "not-found" } | { status: "unavailable" }> {
  if (!base) return { status: "unavailable" };
  try {
    const result = await read<PostResponse>(`/posts/${encodeURIComponent(slug)}`, "blog");
    return result ? { status: "found", post: result.post } : { status: "not-found" };
  } catch {
    return { status: "unavailable" };
  }
}
