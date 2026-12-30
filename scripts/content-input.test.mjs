import assert from "node:assert/strict";
import test from "node:test";
import { conductSections, articleInput, eventInput, eventWindow, memberInput, portraitInput } from "../app/lib/content-input.ts";

function form(values) {
  const fields = new FormData();
  for (const [key, value] of Object.entries(values)) fields.set(key, value);
  return fields;
}

test("member: groups valid past years and rejects unsafe socials and malformed years", () => {
  const good = memberInput(form({ name: " Sample Member ", role: "Lead", academicYear: "2024/2025", github: "https://github.com/example" }));
  assert.equal(good.ok, true);
  assert.equal(good.value.name, "Sample Member");
  assert.equal(good.value.academic_year_start, 2024);
  assert.equal(good.value.github_url, "https://github.com/example");
  for (const href of ["http://example.com", "javascript:alert(1)", "https://user:secret@example.com"]) {
    const invalid = memberInput(form({ name: "", role: "Lead", academicYear: "2024/2026", github: href }));
    assert.equal(invalid.ok, false);
    for (const field of ["name", "academicYear", "github"]) assert.ok(invalid.fieldErrors[field]);
  }
});

test("member: portrait validation enforces MIME, signature, size and exclusive intent", async () => {
  const jpeg = new File([new Uint8Array([255, 216, 255, 224])], "ignored.jpg", { type: "image/jpeg" });
  assert.equal((await portraitInput(form({ portrait: jpeg }))).ok, true);
  assert.equal((await portraitInput(form({ removePortrait: "on" }))).value, "remove");
  assert.equal((await portraitInput(form({ portrait: jpeg, removePortrait: "on" }))).ok, false);
  assert.equal((await portraitInput(form({ portrait: new File(["not a PNG"], "x.png", { type: "image/png" }) }))).ok, false);
  assert.equal((await portraitInput(form({ portrait: new File([new Uint8Array(2 * 1024 * 1024 + 1)], "x.jpg", { type: "image/jpeg" }) }))).ok, false);
});

test("event: uses Lagos start time, accepts a non-GDG link and rejects invalid dates or URLs", () => {
  const good = eventInput(form({ title: "Sample meetup", startsAt: "2028-02-29T10:15", registrationUrl: "https://example.com/register" }));
  assert.equal(good.value.starts_at, "2028-02-29T09:15:00.000Z");
  assert.equal(good.value.registration_url, "https://example.com/register");
  const bad = eventInput(form({ title: "Sample meetup", startsAt: "2027-02-29T10:15", registrationUrl: "data:text/plain,test" }));
  assert.equal(bad.ok, false);
  assert.ok(bad.fieldErrors.startsAt);
  assert.ok(bad.fieldErrors.registrationUrl);
});

test("event: exact start is upcoming and ordering is deterministic", () => {
  const now = Date.parse("2028-02-29T09:15:00Z");
  const rows = [
    { id: "d", startsAt: "2028-02-29T10:15:00Z" },
    { id: "b", startsAt: "2028-02-29T09:15:00Z" },
    { id: "e", startsAt: "2028-02-27T09:15:00Z" },
    { id: "c", startsAt: "2028-02-29T09:14:00Z" },
    { id: "a", startsAt: "2028-02-29T09:15:00Z" },
  ];
  const { upcoming, past } = eventWindow(rows, now);
  assert.deepEqual(upcoming.map(({ id }) => id), ["a", "b", "d"]);
  assert.deepEqual(past.map(({ id }) => id), ["c", "e"]);
});

test("article: requires a title, author and body and keeps paragraph breaks in the supplied text", () => {
  const good = articleInput(form({ title: "Sample article", authorName: "Student Author", body: "Paragraph one.\n\n<script>Example</script>" }));
  assert.equal(good.value.author_name, "Student Author");
  assert.equal(good.value.body, "Paragraph one.\n\n<script>Example</script>");
  const bad = articleInput(form({ body: "x".repeat(30_001) }));
  assert.equal(bad.ok, false);
  for (const field of ["title", "authorName", "body"]) assert.ok(bad.fieldErrors[field]);
});

const text = (value) => ({ type: "text", value });

test("code of conduct: ## lines start sections and everything else stays as written", () => {
  const body = "Welcome.\r\n\r\nSecond intro.\r\n\r\n## Be kind\r\nLine one\r\nline two\r\n\r\nNext paragraph\r\n## Get help";
  const { intro, sections } = conductSections(body);
  assert.deepEqual(intro, [text("Welcome."), text("Second intro.")]);
  assert.deepEqual(sections, [
    { heading: "Be kind", blocks: [text("Line one\nline two"), text("Next paragraph")] },
    { heading: "Get help", blocks: [] },
  ]);
  assert.deepEqual(conductSections("## First line"), { intro: [], sections: [{ heading: "First line", blocks: [] }] });
  for (const plain of ["No sections", "Use ## inside a line", "##NoSpace", "##  \nBlank title"]) {
    assert.deepEqual(conductSections(plain), { intro: [text(plain)], sections: [] });
  }
});

test("code of conduct: lines starting with a dash become one list, with or without a lead-in", () => {
  const list = (...items) => ({ type: "list", items });
  assert.deepEqual(conductSections("May result in:\r\n- A warning\r\n- Removal\r\n\r\nAfter").intro, [
    text("May result in:"), list("A warning", "Removal"), text("After"),
  ]);
  assert.deepEqual(conductSections("- One\n\n- Two").intro, [list("One", "Two")]);
  assert.deepEqual(conductSections("-5 degrees\nwell - known").intro, [text("-5 degrees\nwell - known")]);
});
