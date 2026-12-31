import "server-only";

import { createClient } from "@supabase/supabase-js";
import { defaultConduct } from "./default-conduct";
import type { conductInput } from "./content-input";

type ValidValue<T> = T extends { ok: true; value: infer V } ? V : never;
type ConductFields = ValidValue<ReturnType<typeof conductInput>> & { updated_at: string };
type Table<Row, Insert, Relationships = []> = { Row: Row; Insert: Insert; Update: Partial<Insert>; Relationships: Relationships };
type AlbumFields = { title: string };
type SyncedFields = { key: "gdg_events" | "members" | "member_count"; value: unknown; updated_at: string };
type GalleryPhotoFields = { album_id: string; storage_key: string; alt_text: string };
type Database = {
  public: {
    Tables: {
      code_of_conduct: Table<ConductFields & { id: true }, ConductFields & { id: true }>;
      synced_content: Table<SyncedFields, SyncedFields>;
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
    Functions: Record<never, never>;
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
