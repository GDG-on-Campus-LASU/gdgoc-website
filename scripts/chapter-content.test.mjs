import assert from "node:assert/strict";
import test from "node:test";
import { eventGroups, lagosToday, nameKey, roleLabel, safeHref, teamLabel, teamOfRole } from "../app/lib/chapter-content.ts";

test("short API roles gain their team name and full roles stay as written", () => {
  assert.equal(roleLabel({ role: "Lead", category: "technical" }), "Technical Team Lead");
  assert.equal(roleLabel({ role: "Co-lead", category: "mentorship" }), "Mentorship Team Co-Lead");
  assert.equal(roleLabel({ role: "Member", category: "community" }), "Community Management Team");
  assert.equal(roleLabel({ role: "Co Lead", category: "leads" }), "Co-Lead");
  assert.equal(roleLabel({ role: "Community Lead", category: "leads" }), "Community Lead");
  assert.equal(roleLabel({ role: "Member", category: "unknown" }), "Member");
});

test("names match whatever their order, case or hyphens", () => {
  assert.equal(nameKey("Olufemi-King John"), nameKey("john olufemi king"));
  assert.notEqual(nameKey("Ajasa Shamsudeen"), nameKey("Ajasa Shamsudeen B"));
});

test("links are limited to this site's paths and HTTPS", () => {
  assert.equal(safeHref("/register"), "/register");
  assert.equal(safeHref("https://example.com/a"), "https://example.com/a");
  for (const unsafe of [undefined, "", "javascript:alert(1)", "//evil.example", "/\\evil.example", "http://example.com", "register"]) assert.equal(safeHref(unsafe), undefined);
});

test("an event is upcoming through its last day and undated programmes stay open", () => {
  const events = [
    { id: "later", startDate: "2027-02-01" },
    { id: "running", startDate: "2026-12-29", endDate: "2026-12-31" },
    { id: "older", startDate: "2026-11-01" },
    { id: "ended", startDate: "2026-12-30" },
    { id: "rolling" },
  ];
  const ids = Object.fromEntries(Object.entries(eventGroups(events, "2026-12-31")).map(([key, list]) => [key, list.map(({ id }) => id)]));
  assert.deepEqual(ids, { upcoming: ["running", "later"], open: ["rolling"], past: ["ended", "older"] });
});

test("the day changes at midnight in Lagos, not UTC", () => {
  assert.equal(lagosToday(Date.parse("2026-12-31T22:59:00Z")), "2026-12-31");
  assert.equal(lagosToday(Date.parse("2026-12-31T23:00:00Z")), "2027-01-01");
});

test("built-in members are filed under the team their role names", () => {
  assert.equal(teamOfRole("Community Management Lead"), "community");
  assert.equal(teamOfRole("Technical Team Co-Lead"), "technical");
  assert.equal(teamOfRole("Community Lead"), "leads");
  assert.equal(teamOfRole("GDG Co-Lead (Epe)"), "leads");
  assert.equal(teamLabel("community"), "Community Management");
  assert.equal(teamLabel("unknown"), undefined);
});
