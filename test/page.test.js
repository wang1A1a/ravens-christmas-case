import test from "node:test";
import assert from "node:assert/strict";
import { PAGE_HTML } from "../src/page.js";

test("page has placeholders, cases, suspects and no internal notes", () => {
  assert.match(PAGE_HTML, /__LINQ_NUMBER__/);
  assert.match(PAGE_HTML, /__LINQ_NOTE__/);
  assert.match(PAGE_HTML, /The Stolen Presents/);
  assert.match(PAGE_HTML, /The Missing Star/);
  assert.match(PAGE_HTML, /The Sabotaged Sleigh/);
  assert.match(PAGE_HTML, /The Carol Catastrophe/);
  assert.match(PAGE_HTML, /data-case="4"/);
  assert.match(PAGE_HTML, /bg\/case4\.jpg/);
  assert.doesNotMatch(PAGE_HTML, /王哥/);
  assert.doesNotMatch(PAGE_HTML, /accuse Rudy'\]/); // no spoiler chip
});
