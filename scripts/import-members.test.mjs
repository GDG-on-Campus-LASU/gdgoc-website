import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { communityInput, leaveOutList, parseCsv, publicMembers, shortName } from "../app/lib/member-names.ts";

test("names are shortened to a first name and an initial", () => {
  assert.equal(shortName("ADA", "lovelace"), "Ada L.");
  assert.equal(shortName(" Ada Grace ", "Lovelace"), "Ada L.");
  assert.equal(shortName("al-ameen", "Ayo"), "Al-Ameen A.");
  assert.equal(shortName("Ada", ""), "Ada");
  for (const first of ["O", "Tech", "Mr.", "BTMC25O1108", "ada@example.com", "songs and comedy", ""]) assert.equal(shortName(first, "X"), null);
});

test("only a short name and a count leave the export", () => {
  const rows = parseCsv('\uFEFFfirst_name,last_name,email,company,events_registered_count\r\nAda,"Love, lace",ada@example.com,"A ""B"" C",3\r\nGrace,Hopper,grace@example.com,,0\r\nLinus,T,linus@example.com,,2\r\nBot,Account,bot@example.com,,681\r\n');
  assert.equal(rows.length, 4);
  assert.deepEqual(publicMembers(rows), [["Ada L.", 3], ["Linus T.", 2]]);
  assert.deepEqual(publicMembers(rows, leaveOutList("ADA@example.com\n")), [["Linus T.", 2]]);
});

test("the published list holds nothing but short names and counts", () => {
  const { total, members } = JSON.parse(readFileSync(new URL("../app/community/members.json", import.meta.url), "utf8"));
  assert.ok(total >= members.length && members.length > 0);
  for (const member of members) {
    assert.equal(member.length, 2);
    assert.match(member[0], /^[\p{L}'’-]+(?: \p{Lu}\.)?$/u);
    assert.ok(Number.isInteger(member[1]) && member[1] > 0);
  }
});

test("the server refuses anything but short names and counts", () => {
  assert.deepEqual(communityInput({ total: 5, members: [["Ada L.", 3]], email: "x" }), { total: 5, members: [["Ada L.", 3]] });
  for (const members of [[], [["ada@example.com", 1]], [["Ada Lovelace", 1]], [["Ada L.", 0]], [["Ada L.", 1, "extra"]], "Ada"]) assert.equal(communityInput({ total: 5, members }), null);
  assert.equal(communityInput(null), null);
});
