"use server";

import { revalidatePath } from "next/cache";
import { adminAuth, requireAdmin, requireContributor } from "../lib/admin-session";
import { articleInput, recordId, type ContentResult } from "../lib/content-input";
import { contentStore } from "../lib/content-store";

const unavailable = { ok: false, code: "unavailable" } as const;

export async function submitArticle(_: ContentResult | null, form: FormData): Promise<ContentResult> {
  const access = await requireContributor();
  if (access !== "approved") return { ok: false, code: access };
  const input = articleInput(form);
  if (!input.ok) return { ok: false, code: "invalid", fieldErrors: input.fieldErrors };
  const db = contentStore();
  if (!db) return unavailable;
  const { error } = await db.from("blog_submissions").insert(input.value);
  return error ? unavailable : { ok: true };
}

export async function listPendingSubmissions() {
  if (await requireAdmin(await adminAuth(false)) !== "approved") return null;
  const result = await contentStore()?.from("blog_submissions").select("id,title,author_name,body")
    .order("submitted_at").order("id").limit(20);
  return result && !result.error ? result.data : null;
}

async function review(form: FormData, approve: boolean): Promise<ContentResult> {
  const access = await requireAdmin();
  if (access !== "approved") return { ok: false, code: access };
  const [id, ...extra] = form.getAll("id");
  if (!recordId(id) || extra.length) return { ok: false, code: "invalid", fieldErrors: { id: "Choose a valid record." } };
  const db = contentStore();
  if (!db) return unavailable;
  const { data, error } = approve
    ? await db.rpc("approve_blog_submission", { submission_id: id })
    : await db.from("blog_submissions").delete().eq("id", id).select("id").maybeSingle();
  if (error) return unavailable;
  if (!data) return { ok: false, code: "not_found" };
  revalidatePath("/admin");
  if (approve) {
    revalidatePath("/blog");
    revalidatePath(`/blog/${id}`);
  }
  return { ok: true };
}

export async function approveSubmission(_: ContentResult | null, form: FormData) {
  return review(form, true);
}

export async function declineSubmission(_: ContentResult | null, form: FormData) {
  return review(form, false);
}
