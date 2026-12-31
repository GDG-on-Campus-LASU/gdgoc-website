"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "../lib/admin-session";
import type { ContentResult } from "../lib/content-input";
import { communityInput } from "../lib/member-names";
import { saveSynced, syncGdgPage } from "../lib/synced-content";

const unsaved = "Couldn’t save. If this keeps happening, ask the site maintainer to check that the latest database update has been applied.";

export async function syncNow(): Promise<ContentResult> {
  const access = await requireAdmin();
  if (access !== "approved") return { ok: false, code: access };
  const result = await syncGdgPage();
  if (result !== "synced") return { ok: false, code: "unavailable", fieldErrors: { id: result === "unsaved" ? unsaved : "Couldn’t read the GDG page. Nothing was changed. Try again in a few minutes." } };
  updateTag("synced-gdg_events");
  updateTag("synced-member_count");
  revalidatePath("/admin");
  return { ok: true };
}

export async function saveMembers(value: unknown): Promise<ContentResult> {
  const access = await requireAdmin();
  if (access !== "approved") return { ok: false, code: access };
  const community = communityInput(value);
  if (!community) return { ok: false, code: "invalid" };
  if (!await saveSynced("members", community)) return { ok: false, code: "unavailable", fieldErrors: { id: unsaved } };
  updateTag("synced-members");
  revalidatePath("/admin");
  return { ok: true };
}
