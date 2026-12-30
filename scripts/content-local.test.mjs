import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";

function localOrigin(value) {
  const url = new URL(value);
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname), "Test endpoints must be local");
  return url.origin;
}

const app = localOrigin(process.env.SITE_ORIGIN);
const db = createClient(localOrigin(process.env.SUPABASE_URL), process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function dataOf(result) {
  assert.ok(!result.error, `Local Supabase error: ${result.error?.code ?? result.error?.statusCode ?? "unknown"}`);
  return result.data;
}

function page(path) {
  return fetch(new URL(path, app), { redirect: "manual", signal: AbortSignal.timeout(15000) });
}

test("member: a private file is delivered only while referenced by a real member", async () => {
  const id = randomUUID();
  const key = randomUUID();
  const bucket = db.storage.from("team-portraits");
  const image = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l5cAAAAASUVORK5CYII=", "base64");
  try {
    dataOf(await bucket.upload(key, image, { contentType: "image/png" }));
    assert.equal((await page(`/teams/portrait/${id}`)).status, 404);
    dataOf(await db.from("team_members").insert({ id, name: "Sample Member", role: "Lead", portrait_key: key }));
    const response = await page(`/teams/portrait/${id}`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "image/png");
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), image);
    const updated = dataOf(await db.from("team_members").update({ academic_year_start: 2024 }).eq("id", id).select("academic_year_start").single());
    assert.equal(updated.academic_year_start, 2024);
    dataOf(await db.from("team_members").delete().eq("id", id));
    assert.equal((await page(`/teams/portrait/${id}`)).status, 404);
  } finally {
    dataOf(await db.from("team_members").delete().eq("id", id));
    dataOf(await bucket.remove([key]));
  }
});

test("event: a real event can be inserted and deleted independently of its registration URL", async () => {
  const id = randomUUID();
  const pastId = randomUUID();
  const title = `Sample Event ${id}`;
  const pastTitle = `Past Sample ${pastId}`;
  const url = "https://example.com/signup";
  try {
    const row = dataOf(await db.from("chapter_events").insert({ id, title, starts_at: new Date(Date.now() + 86_400_000).toISOString(), registration_url: url }).select("registration_url").single());
    dataOf(await db.from("chapter_events").insert({ id: pastId, title: pastTitle, starts_at: new Date(Date.now() - 86_400_000).toISOString() }));
    assert.equal(row.registration_url, url);
    const home = await (await page("/")).text();
    const events = await (await page("/events")).text();
    assert.ok(home.includes(title));
    assert.ok(!home.includes(pastTitle));
    assert.ok(events.includes(title) && events.includes(pastTitle));
    assert.ok(events.includes(`href="${url}"`));
    dataOf(await db.from("chapter_events").delete().eq("id", id));
    assert.ok(!(await (await page("/")).text()).includes(title));
    assert.ok(!(await (await page("/events")).text()).includes(title));
  } finally {
    dataOf(await db.from("chapter_events").delete().in("id", [id, pastId]));
  }
});

test("article: the full body is stored verbatim and deletion removes the row", async () => {
  const id = randomUUID();
  const title = `Sample Article ${id}`;
  const body = "Two paragraphs.\n\n<em>This is text.</em>";
  try {
    const row = dataOf(await db.from("student_articles").insert({ id, title, author_name: "Sample Author", body }).select("body").single());
    assert.equal(row.body, body);
    assert.ok((await (await page("/blog")).text()).includes(title));
    const response = await page(`/blog/${id}`);
    assert.equal(response.status, 200);
    const article = await response.text();
    assert.ok(article.includes("Sample Author"));
    assert.ok(article.includes("&lt;em&gt;This is text.&lt;/em&gt;"));
    assert.ok(!article.includes("<em>This is text.</em>"));
    dataOf(await db.from("student_articles").delete().eq("id", id));
    assert.equal((await page(`/blog/${id}`)).status, 404);
    assert.ok(!(await (await page("/blog")).text()).includes(title));
  } finally {
    dataOf(await db.from("student_articles").delete().eq("id", id));
  }
});

test("blog index features the latest post once and lists earlier posts below it", async () => {
  const latest = randomUUID();
  const earlier = randomUUID();
  const fixtures = [latest, earlier].map((id, index) => ({
    id, title: `Journal fixture ${id}`, author_name: "Test Writer", body: "Journal fixture text.",
    published_at: new Date(Date.now() + (2 - index) * 86_400_000).toISOString(),
  }));
  try {
    dataOf(await db.from("student_articles").insert(fixtures));
    const html = await (await page("/blog")).text();
    const latestLink = `href="/blog/${latest}"`;
    const earlierLink = `href="/blog/${earlier}"`;
    const earlierHeading = html.indexOf('id="earlier-articles"');
    assert.ok(earlierHeading >= 0);
    assert.match(html.slice(0, earlierHeading), /Latest article/);
    assert.equal(html.split(latestLink).length, 2, "one link to the featured post");
    assert.ok(html.indexOf(latestLink) >= 0 && html.indexOf(latestLink) < earlierHeading);
    assert.ok(html.indexOf(earlierLink) > earlierHeading);
  } finally {
    dataOf(await db.from("student_articles").delete().in("id", [latest, earlier]));
  }
});

test("blog submission route is reachable and pending rows have no public URL until approval", async () => {
  const id = randomUUID();
  const title = `Pending Article ${id}`;
  const response = await page("/blog/submit");
  assert.equal(response.status, 200);
  // Next dev replaces document cache headers with no-store, which forbids private and shared storage.
  assert.match(response.headers.get("cache-control"), /(?:^|,\s*)no-store(?:,|$)/);
  assert.match(await response.text(), /Sign in with Google/);
  try {
    dataOf(await db.from("blog_submissions").insert({ id, title, author_name: "Test Writer", body: "<em>Plain text</em>" }));
    const index = await (await page("/blog")).text();
    assert.match(index, /href="\/blog\/submit"/);
    assert.ok(!index.includes(title));
    const signedOutAdmin = await (await page("/admin")).text();
    assert.ok(!signedOutAdmin.includes(title));
    assert.ok(!signedOutAdmin.includes("Pending blog submissions"));
    assert.equal((await page(`/blog/${id}`)).status, 404);
    assert.equal(dataOf(await db.rpc("approve_blog_submission", { submission_id: id })), id);
    assert.ok((await (await page("/blog")).text()).includes(title));
    const article = await page(`/blog/${id}`);
    assert.equal(article.status, 200);
    const html = await article.text();
    assert.ok(html.includes("&lt;em&gt;Plain text&lt;/em&gt;"));
    assert.ok(!html.includes("<em>Plain text</em>"));
  } finally {
    dataOf(await db.from("blog_submissions").delete().eq("id", id));
    dataOf(await db.from("student_articles").delete().eq("id", id));
  }
});
