"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "../lib/admin-session";
import { conductInput, type ContentResult } from "../lib/content-input";
import { contentStore } from "../lib/content-store";

const unavailable = { ok: false, code: "unavailable" } as const;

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

export async function saveCodeOfConduct(_: ContentResult | null, form: FormData): Promise<ContentResult> {
  const admin = await adminStore();
  if (!admin.ok) return admin;
  const input = conductInput(form);
  if (!input.ok) return { ok: false, code: "invalid", fieldErrors: input.fieldErrors };
  const { error } = await admin.db.from("code_of_conduct").upsert({ id: true, ...input.value, updated_at: new Date().toISOString() });
  return error ? unavailable : committed(["/code-of-conduct"]);
}
