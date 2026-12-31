import assert from "node:assert/strict";
import test from "node:test";
import { conductSections } from "../app/lib/content-input.ts";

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
