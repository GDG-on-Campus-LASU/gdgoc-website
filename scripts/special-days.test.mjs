import assert from "node:assert/strict";
import test from "node:test";
import { specialDays } from "../app/lib/special-days.ts";

const on = (year, title) => specialDays(year).find((day) => day.title === title)?.iso;

test("holidays that move are worked out for each year", () => {
  assert.deepEqual([2026, 2027, 2028].map((year) => on(year, "Good Friday")), ["2026-04-03", "2027-03-26", "2028-04-14"]);
  assert.deepEqual([2026, 2027, 2028].map((year) => on(year, "Easter Monday")), ["2026-04-06", "2027-03-29", "2028-04-17"]);
  assert.equal(on(2027, "Safer Internet Day"), "2027-02-09");
  assert.equal(on(2027, "Girls in ICT Day"), "2027-04-22");
  assert.deepEqual([2027, 2028].map((year) => on(year, "Programmers’ Day")), ["2027-09-13", "2028-09-12"]);
});

test("no month is empty, every date is real and ids are unique", () => {
  for (let year = 2026; year < 2040; year++) {
    const days = specialDays(year);
    assert.equal(new Set(days.map(({ iso }) => iso.slice(0, 7))).size, 12);
    assert.equal(new Set(days.map(({ id }) => id)).size, days.length);
    for (const { iso } of days) assert.equal(new Date(`${iso}T00:00:00Z`).toISOString().slice(0, 10), iso);
  }
});

test("moon-dependent holidays say their date can change", () => {
  const eid = specialDays(2027).filter(({ title }) => title.startsWith("Eid"));
  assert.equal(eid.length, 5);
  assert.ok(eid.every(({ kind, note }) => kind === "holiday" && note.includes("moon sighting")));
});
