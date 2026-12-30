import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { adminApproval, verifiedGoogleEmail } from "../app/lib/admin-approval.ts";

const url = new URL(process.env.SUPABASE_URL);
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname), "Database must be local");
const db = createClient(url.origin, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const identity = {
  email: "writer@example.com", email_confirmed_at: "2026-01-01T00:00:00Z",
  app_metadata: { provider: "google" },
  identities: [{ provider: "google", identity_data: { email: "writer@example.com", email_verified: true } }],
};
let user = null;
let allowlist = "";
const refreshed = [];
const state = Symbol.for("blog action local test");
globalThis[state] = {
  adminAuth: async () => null,
  requireAdmin: async () => adminApproval(user, allowlist),
  requireContributor: async () => !user ? "unauthenticated" : verifiedGoogleEmail(user) ? "approved" : "forbidden",
  contentStore: () => db,
  revalidatePath: (path) => refreshed.push(path),
};

// Exercise the actual actions and real local DB while supplying a deterministic authenticated identity.
const hook = registerHooks({ resolve(specifier, context, next) {
  const bindings = {
    "../lib/admin-session": "adminAuth, requireAdmin, requireContributor",
    "../lib/content-store": "contentStore",
    "next/cache": "revalidatePath",
  }[specifier];
  if (bindings) return { url: `data:text/javascript,export const { ${bindings} } = globalThis[Symbol.for("blog action local test")]`, shortCircuit: true };
  return next(specifier === "../lib/content-input" ? `${specifier}.ts` : specifier, context);
} });
const { submitArticle, approveSubmission, declineSubmission, listPendingSubmissions } = await import("../app/blog/submission-actions.ts");
hook.deregister();

function dataOf(result) {
  assert.ok(!result.error, `Local database error: ${result.error?.code ?? "unknown"}`);
  return result.data;
}

function form(fields) {
  const result = new FormData();
  for (const [key, value] of Object.entries(fields)) result.set(key, value);
  return result;
}

test("only verified writers submit, and only current admins read and decide what becomes public", async () => {
  const title = `Local submission ${randomUUID()}`;
  const body = "<b>not markup</b>";
  const fields = form({ title, authorName: "Test Writer", body });
  const pending = async () => dataOf(await db.from("blog_submissions").select("id").eq("title", title));
  try {
    assert.deepEqual(await submitArticle(null, fields), { ok: false, code: "unauthenticated" });
    user = { ...identity, app_metadata: { provider: "email" } };
    assert.deepEqual(await submitArticle(null, fields), { ok: false, code: "forbidden" });
    user = identity;
    const invalid = await submitArticle(null, form({ title, body: "x".repeat(30001) }));
    assert.equal(invalid.code, "invalid");
    assert.deepEqual(Object.keys(invalid.fieldErrors).sort(), ["authorName", "body"]);
    assert.equal((await pending()).length, 0);
    assert.deepEqual(await submitArticle(null, fields), { ok: true });
    const [row] = await pending();
    const decision = form({ id: row.id });
    assert.equal(dataOf(await db.from("student_articles").select("id").eq("id", row.id)).length, 0);
    assert.equal(await listPendingSubmissions(), null);
    assert.deepEqual(await approveSubmission(null, decision), { ok: false, code: "forbidden" });
    assert.deepEqual(await declineSubmission(null, decision), { ok: false, code: "forbidden" });
    allowlist = identity.email;
    assert.ok((await listPendingSubmissions()).some((item) => item.id === row.id && item.body === body));
    assert.equal((await approveSubmission(null, form({ id: "bad" }))).code, "invalid");
    assert.deepEqual(await approveSubmission(null, decision), { ok: true });
    assert.deepEqual(await approveSubmission(null, decision), { ok: false, code: "not_found" });
    assert.equal((await pending()).length, 0);
    assert.equal(dataOf(await db.from("student_articles").select("body").eq("id", row.id).single()).body, body);
    assert.ok(refreshed.includes(`/blog/${row.id}`));
    assert.deepEqual(await submitArticle(null, fields), { ok: true });
    const [decline] = await pending();
    allowlist = "";
    assert.equal((await declineSubmission(null, form({ id: decline.id }))).code, "forbidden");
    allowlist = identity.email;
    assert.deepEqual(await declineSubmission(null, form({ id: decline.id })), { ok: true });
    assert.equal(dataOf(await db.from("student_articles").select("id").eq("id", decline.id)).length, 0);
    assert.equal((await pending()).length, 0);
  } finally {
    dataOf(await db.from("blog_submissions").delete().eq("title", title));
    dataOf(await db.from("student_articles").delete().eq("title", title));
  }
});
