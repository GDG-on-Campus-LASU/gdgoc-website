import assert from "node:assert/strict";
import test from "node:test";
import { pastEvents } from "../app/data/past-events.ts";

test("past events have unique ids, real dates in order and a GDG link", () => {
  assert.equal(new Set(pastEvents.map(({ id }) => id)).size, pastEvents.length);
  const dates = pastEvents.map(({ startDate }) => startDate);
  assert.deepEqual(dates, dates.toSorted().reverse());
  for (const { startDate, endDate, color, date, cta } of pastEvents) {
    assert.equal(new Date(startDate).toISOString().slice(0, 10), startDate);
    assert.ok(!endDate || endDate > startDate);
    assert.ok(color && !date.includes("Invalid"));
    assert.match(cta.href, /^https:\/\/gdg\.community\.dev\/events\/details\/[a-z0-9-]+\/$/);
  }
});
