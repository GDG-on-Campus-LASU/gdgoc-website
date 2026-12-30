import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";

for (const name of ["SUPABASE_URL", "SITE_ORIGIN"]) {
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(new URL(process.env[name]).hostname), `${name} must be local`);
}
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
let access = "unauthenticated";
const refreshed = [];
globalThis[Symbol.for("conduct action local test")] = {
  requireAdmin: async () => access,
  contentStore: () => db,
  PORTRAITS: "team-portraits",
  revalidatePath: (path) => refreshed.push(path),
};

// Exercise the actual action and real local DB while supplying the result of the admin check.
const hook = registerHooks({ resolve(specifier, context, next) {
  const bindings = {
    "../lib/admin-session": "requireAdmin",
    "../lib/content-store": "contentStore, PORTRAITS",
    "next/cache": "revalidatePath",
  }[specifier];
  if (bindings) return { url: `data:text/javascript,export const { ${bindings} } = globalThis[Symbol.for("conduct action local test")]`, shortCircuit: true };
  return next(specifier === "../lib/content-input" ? `${specifier}.ts` : specifier, context);
} });
const { saveCodeOfConduct } = await import("../app/admin/content-actions.ts");
hook.deregister();

function form(body) {
  const result = new FormData();
  if (body !== undefined) result.set("body", body);
  return result;
}

async function rows() {
  const { data, error } = await db.from("code_of_conduct").select("body,updated_at");
  assert.ok(!error, `Local database error: ${error?.code ?? "unknown"}`);
  return data;
}

async function publicPage(path = "/code-of-conduct") {
  const response = await fetch(new URL(path, process.env.SITE_ORIGIN), { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200);
  return response.text();
}

test("only an approved admin replaces the single public code of conduct", async (t) => {
  // The server role cannot delete this row, so never run against text somebody has saved.
  const before = await rows();
  if (before.length && !before[0].body.startsWith("Local conduct test ")) return t.skip("Saved text exists; not overwriting it");

  if (!before.length) {
    assert.ok((await publicPage("/")).includes("Harassment is not allowed"));
    const page = await publicPage();
    assert.ok(page.includes("If something goes wrong") && !page.includes("Last updated"));
  }

  const first = `Local conduct test ${randomUUID()}`;
  for (const denied of ["unauthenticated", "forbidden", "unavailable"]) {
    access = denied;
    assert.deepEqual(await saveCodeOfConduct(null, form(first)), { ok: false, code: denied });
  }
  assert.deepEqual(await rows(), before);

  access = "approved";
  assert.deepEqual(await saveCodeOfConduct(null, form(`  ${first}\n\n<b>not markup</b>  `)), { ok: true });
  const [saved, ...extra] = await rows();
  assert.equal(extra.length, 0);
  assert.equal(saved.body, `${first}\n\n<b>not markup</b>`);
  assert.ok(refreshed.includes("/code-of-conduct"));
  const html = await publicPage();
  assert.ok(html.includes(first) && html.includes("Last updated") && !html.includes("If something goes wrong"));
  assert.ok(html.includes("&lt;b&gt;not markup&lt;/b&gt;"));
  assert.ok(!html.includes("<b>not markup</b>"));

  for (const invalid of [undefined, "   ", "x".repeat(30_001)]) {
    const result = await saveCodeOfConduct(null, form(invalid));
    assert.equal(result.code, "invalid");
    assert.ok(result.fieldErrors.body);
  }
  assert.deepEqual(await rows(), [saved]);

  const second = `Local conduct test ${randomUUID()}`;
  assert.deepEqual(await saveCodeOfConduct(null, form(`${second}\n\n## Sample rule title`)), { ok: true });
  const after = await rows();
  assert.equal(after.length, 1);
  assert.equal(after[0].body, `${second}\n\n## Sample rule title`);
  assert.ok(Date.parse(after[0].updated_at) > Date.parse(saved.updated_at));
  const updated = await publicPage();
  assert.ok(updated.includes(second) && !updated.includes(first));
  const home = await publicPage("/");
  assert.ok(home.includes("Sample rule title") && !home.includes(second));
});
