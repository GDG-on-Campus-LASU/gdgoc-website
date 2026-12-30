"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "../lib/admin-session";
import { articleInput, conductInput, eventInput, memberInput, portraitInput, recordId, type ContentResult } from "../lib/content-input";
import { contentStore, PORTRAITS } from "../lib/content-store";

const unavailable = { ok: false, code: "unavailable" } as const;
const notFound = { ok: false, code: "not_found" } as const;
const invalidId = { ok: false, code: "invalid", fieldErrors: { id: "Choose a valid record." } } as const;

async function adminStore() {
  const access = await requireAdmin();
  if (access !== "approved") return { ok: false, code: access } as const;
  const db = contentStore();
  return db ? { ok: true, db } as const : unavailable;
}

function committed(paths: string[]): ContentResult {
  revalidatePath("/admin");
  for (const path of paths) revalidatePath(path);
  return { ok: true };
}

async function cleanPortrait(db: NonNullable<ReturnType<typeof contentStore>>, key: string | null) {
  if (!key) return;
  const { error } = await db.storage.from(PORTRAITS).remove([key]);
  if (error) console.warn("Private portrait cleanup failed.");
}

export async function saveMember(_: ContentResult | null, form: FormData): Promise<ContentResult> {
  const admin = await adminStore();
  if (!admin.ok) return admin;
  const { db } = admin;
  const id = form.get("id");
  if (id !== null && !recordId(id)) return invalidId;
  const member = memberInput(form);
  if (!member.ok) return { ok: false, code: "invalid", fieldErrors: member.fieldErrors };
  const portrait = await portraitInput(form);
  if (!portrait.ok) return { ok: false, code: "invalid", fieldErrors: portrait.fieldErrors };

  let oldKey = null;
  if (id) {
    const { data, error } = await db.from("team_members").select("portrait_key").eq("id", id).maybeSingle();
    if (error) return unavailable;
    if (!data) return notFound;
    oldKey = data.portrait_key;
  }

  let newKey = null;
  if (portrait.value instanceof File) {
    newKey = randomUUID();
    const { error } = await db.storage.from(PORTRAITS).upload(newKey, portrait.value, { contentType: portrait.value.type });
    if (error) return unavailable;
  }
  const portrait_key = portrait.value === "remove" ? null : newKey ?? oldKey;
  const values = { ...member.value, portrait_key };
  const existing = id ? db.from("team_members").update(values).eq("id", id) : null;
  const query = existing ? (oldKey ? existing.eq("portrait_key", oldKey) : existing.is("portrait_key", null)) : db.from("team_members").insert(values);
  const { data, error } = await query.select("id").maybeSingle();
  if (error || !data) {
    if (!error || error.code) await cleanPortrait(db, newKey);
    else if (newKey) console.warn("Could not confirm portrait publication. Check private storage references.");
    return error ? unavailable : notFound;
  }
  if (oldKey !== portrait_key) await cleanPortrait(db, oldKey);
  return committed(["/teams"]);
}

export async function deleteMember(_: ContentResult | null, form: FormData): Promise<ContentResult> {
  const admin = await adminStore();
  if (!admin.ok) return admin;
  const id = form.get("id");
  if (!recordId(id)) return invalidId;
  const { data, error } = await admin.db.from("team_members").delete().eq("id", id).select("portrait_key").maybeSingle();
  if (error) return unavailable;
  if (!data) return notFound;
  await cleanPortrait(admin.db, data.portrait_key);
  return committed(["/teams"]);
}

export async function addEvent(_: ContentResult | null, form: FormData): Promise<ContentResult> {
  const admin = await adminStore();
  if (!admin.ok) return admin;
  const input = eventInput(form);
  if (!input.ok) return { ok: false, code: "invalid", fieldErrors: input.fieldErrors };
  const { error } = await admin.db.from("chapter_events").insert(input.value);
  return error ? unavailable : committed(["/", "/events"]);
}

export async function deleteEvent(_: ContentResult | null, form: FormData): Promise<ContentResult> {
  const admin = await adminStore();
  if (!admin.ok) return admin;
  const id = form.get("id");
  if (!recordId(id)) return invalidId;
  const { data, error } = await admin.db.from("chapter_events").delete().eq("id", id).select("id").maybeSingle();
  return error ? unavailable : data ? committed(["/", "/events"]) : notFound;
}

export async function publishArticle(_: ContentResult | null, form: FormData): Promise<ContentResult> {
  const admin = await adminStore();
  if (!admin.ok) return admin;
  const input = articleInput(form);
  if (!input.ok) return { ok: false, code: "invalid", fieldErrors: input.fieldErrors };
  const { error } = await admin.db.from("student_articles").insert(input.value);
  return error ? unavailable : committed(["/blog"]);
}

export async function deleteArticle(_: ContentResult | null, form: FormData): Promise<ContentResult> {
  const admin = await adminStore();
  if (!admin.ok) return admin;
  const id = form.get("id");
  if (!recordId(id)) return invalidId;
  const { data, error } = await admin.db.from("student_articles").delete().eq("id", id).select("id").maybeSingle();
  return error ? unavailable : data ? committed(["/blog", `/blog/${id}`]) : notFound;
}

export async function saveCodeOfConduct(_: ContentResult | null, form: FormData): Promise<ContentResult> {
  const admin = await adminStore();
  if (!admin.ok) return admin;
  const input = conductInput(form);
  if (!input.ok) return { ok: false, code: "invalid", fieldErrors: input.fieldErrors };
  const { error } = await admin.db.from("code_of_conduct").upsert({ id: true, ...input.value, updated_at: new Date().toISOString() });
  return error ? unavailable : committed(["/code-of-conduct"]);
}
