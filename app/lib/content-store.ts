import "server-only";

import { createClient } from "@supabase/supabase-js";
import { defaultConduct } from "./default-conduct";
import { eventWindow, type articleInput, type conductInput, type eventInput, type memberInput } from "./content-input";

type ValidValue<T> = T extends { ok: true; value: infer V } ? V : never;
type MemberFields = ValidValue<ReturnType<typeof memberInput>>;
type EventFields = ValidValue<ReturnType<typeof eventInput>>;
type ArticleFields = ValidValue<ReturnType<typeof articleInput>>;
type ConductFields = ValidValue<ReturnType<typeof conductInput>> & { updated_at: string };
type Table<Row, Insert, Relationships = []> = { Row: Row; Insert: Insert; Update: Partial<Insert>; Relationships: Relationships };
type AlbumFields = { title: string };
type GalleryPhotoFields = { album_id: string; storage_key: string; alt_text: string };
type Database = {
  public: {
    Tables: {
      team_members: Table<MemberFields & { id: string; portrait_key: string | null; created_at: string }, MemberFields & { portrait_key?: string | null }>;
      chapter_events: Table<EventFields & { id: string }, EventFields>;
      student_articles: Table<ArticleFields & { id: string; published_at: string }, ArticleFields>;
      blog_submissions: Table<ArticleFields & { id: string; submitted_at: string }, ArticleFields>;
      code_of_conduct: Table<ConductFields & { id: true }, ConductFields & { id: true }>;
      gallery_albums: Table<AlbumFields & { id: string; created_at: string }, AlbumFields>;
      gallery_photos: Table<GalleryPhotoFields & { id: string; created_at: string }, GalleryPhotoFields, [{
        foreignKeyName: "gallery_photos_album_fkey";
        columns: ["album_id"];
        isOneToOne: false;
        referencedRelation: "gallery_albums";
        referencedColumns: ["id"];
      }]>;
    };
    Views: Record<never, never>;
    Functions: {
      approve_blog_submission: { Args: { submission_id: string }; Returns: string | null };
    };
  };
};

export function contentStore() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  }) : null;
}

export const PORTRAITS = "team-portraits";

// shortcut: list pages are unpaginated; add paging if the chapter approaches its project row limit.
export async function listMembers() {
  const result = await contentStore()?.from("team_members")
    .select("id,name,role,academic_year_start,portrait_key,x_url,instagram_url,linkedin_url,github_url")
    .order("academic_year_start", { ascending: false, nullsFirst: true }).order("created_at").order("id");
  if (!result || result.error) return null;
  return result.data.map((row) => ({
    id: row.id,
    name: row.name,
    role: row.role,
    academicYearStart: row.academic_year_start,
    portrait: row.portrait_key ? `/teams/portrait/${row.id}` : undefined,
    socials: {
      x: row.x_url ?? undefined,
      instagram: row.instagram_url ?? undefined,
      linkedin: row.linkedin_url ?? undefined,
      github: row.github_url ?? undefined,
    },
  }));
}

export async function listEvents() {
  const result = await contentStore()?.from("chapter_events")
    .select("id,title,starts_at,description,registration_url").order("starts_at").order("id");
  if (!result || result.error) return null;
  return result.data.map((row) => ({
    id: row.id, title: row.title, startsAt: row.starts_at, description: row.description, registrationUrl: row.registration_url,
  }));
}

export async function readEventSchedule() {
  const now = Date.now();
  const events = await listEvents();
  return events === null ? null : eventWindow(events, now);
}

export async function listArticles() {
  const result = await contentStore()?.from("student_articles")
    .select("id,title,author_name,published_at").order("published_at", { ascending: false }).order("id", { ascending: false });
  if (!result || result.error) return null;
  return result.data.map((row) => ({ id: row.id, title: row.title, authorName: row.author_name, publishedAt: row.published_at }));
}

export async function articleExists(id: string) {
  const result = await contentStore()?.from("student_articles").select("id").eq("id", id).maybeSingle();
  return !result || result.error ? null : Boolean(result.data);
}

export async function findArticle(id: string) {
  const result = await contentStore()?.from("student_articles").select("title,author_name,published_at,body").eq("id", id).maybeSingle();
  if (!result || result.error) return { status: "unavailable" } as const;
  if (!result.data) return { status: "not-found" } as const;
  const row = result.data;
  return { status: "found", title: row.title, authorName: row.author_name, publishedAt: row.published_at, body: row.body } as const;
}

export async function readCodeOfConduct() {
  const result = await contentStore()?.from("code_of_conduct").select("body,updated_at").maybeSingle();
  // PGRST205: the table is not deployed yet, so no admin can have replaced the default text.
  if (result?.error?.code === "PGRST205" || (result && !result.error && !result.data)) {
    return { status: "found", body: defaultConduct, updatedAt: null } as const;
  }
  // Public pages still show the default text; the status stops the admin form from offering it over unread saved text.
  if (!result?.data) return { status: "unavailable", body: defaultConduct, updatedAt: null } as const;
  return { status: "found", body: result.data.body, updatedAt: result.data.updated_at } as const;
}
