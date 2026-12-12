// Achievements + share-card logic, extracted verbatim from the shipped page
// script (between META markers) so tests cover exactly what players run.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { PAGE_HTML } from "../src/page.js";

const start = PAGE_HTML.indexOf("/*META-START*/");
const end = PAGE_HTML.indexOf("/*META-END*/");
assert.ok(start >= 0 && end > start, "meta markers present");
const src = PAGE_HTML.slice(start, end);
const CASE_META = {
  "stolen-presents": { n: "Case I · The Stolen Presents", clues: 5 },
  "missing-star": { n: "Case II · The Missing Star", clues: 4 },
  "sabotaged-sleigh": { n: "Case III · The Sabotaged Sleigh", clues: 4 },
  "carol-catastrophe": { n: "Case IV · The Carol Catastrophe", clues: 5 },
};
const ctx = vm.createContext({ CASE_META, console });
vm.runInContext(src + "\n;globalThis.__meta={ACHIEVEMENTS,sanitizeMeta,starRating,cleanName,shareCaption,evaluateAchievements};", ctx);
const M = ctx.__meta;
const result = (over = {}) => ({
  caseId: "stolen-presents", score: 175, clues: 5, cluesTotal: 5,
  hints: 0, accusationsLeft: 3, statements: 3, durationMs: 120000, ...over,
});

test("meta: dirty/forged saves are sanitized and clamped", () => {
  for (const raw of [null, undefined, 42, "x", [], { unlocked: "yes" }, { best: [1] }]) {
    const m = M.sanitizeMeta(raw);
    assert.equal(Object.keys(m.unlocked).length, 0);
    assert.equal(m.lastResult, null);
  }
  const forged = M.sanitizeMeta({
    unlocked: { "first-solve": 123, "made-up": 1, triple: "abc" },
    best: { "stolen-presents": 99999, "missing-star": -50, evil: 300 },
    solves: { "stolen-presents": 1e9 },
    lastResult: { caseId: "stolen-presents", score: 99999, clues: 99, cluesTotal: 0, hints: -3, accusationsLeft: 99 },
  });
  assert.deepEqual([...Object.keys(forged.unlocked)].sort(), ["first-solve", "triple"]);
  assert.equal(forged.best["stolen-presents"], 300);
  assert.equal(forged.best["missing-star"], 0);
  assert.equal(forged.best.evil, undefined);
  assert.equal(forged.solves["stolen-presents"], 999);
  assert.equal(forged.lastResult.score, 300);
  assert.equal(forged.lastResult.accusationsLeft, 3);
  assert.equal(M.sanitizeMeta({ lastResult: { caseId: "nope" } }).lastResult, null);
});

test("meta: achievements unlock once, no farming by re-solving", () => {
  const meta = M.sanitizeMeta(null);
  meta.solves["stolen-presents"] = 1;
  const fresh = M.evaluateAchievements(meta, result());
  assert.ok(fresh.includes("first-solve") && fresh.includes("no-hint"));
  assert.ok(fresh.includes("all-clues") && fresh.includes("sharp"));
  assert.ok(fresh.includes("scholar") && fresh.includes("swift"));
  assert.ok(!fresh.includes("comeback") && !fresh.includes("triple"));
  // Re-solving same case: nothing new.
  meta.solves["stolen-presents"] = 50;
  assert.equal(M.evaluateAchievements(meta, result()).length, 0);
  // Third distinct case no longer completes the set (four cases now).
  meta.solves["missing-star"] = 1; meta.solves["sabotaged-sleigh"] = 1;
  const fresh2 = M.evaluateAchievements(meta, result({ caseId: "sabotaged-sleigh", accusationsLeft: 1, hints: 2, clues: 2, statements: 1, durationMs: 999999 }));
  assert.deepEqual([...fresh2].sort(), ["comeback"]);
  // Fourth case: Saviour (all four) + Encore unlock together, once.
  meta.solves["carol-catastrophe"] = 1;
  const fresh3 = M.evaluateAchievements(meta, result({ caseId: "carol-catastrophe", accusationsLeft: 1, hints: 2, clues: 2, statements: 1, durationMs: 999999 }));
  assert.deepEqual([...fresh3].sort(), ["encore", "triple"]);
  assert.equal(M.evaluateAchievements(meta, result({ caseId: "carol-catastrophe" })).length, 0);
});

test("meta: star rating boundaries", () => {
  assert.equal(M.starRating(0), 1);
  assert.equal(M.starRating(124), 1);
  assert.equal(M.starRating(125), 2);
  assert.equal(M.starRating(159), 2);
  assert.equal(M.starRating(160), 3);
  assert.equal(M.starRating(99999), 3);
  assert.equal(M.starRating("junk"), 1);
});

test("meta: share caption clamps hostile names", () => {
  const long = "A".repeat(5000);
  const cap = M.shareCaption(result(), long);
  assert.ok(cap.length < 400);
  assert.ok(cap.includes("175 points ★★★"));
  assert.ok(cap.includes("https://wang1a1a.github.io/ravens-christmas-case/"));
  const ctrl = M.shareCaption(result(), "Evil\u0000\u001f\nName🎄".repeat(10));
  assert.ok(!/[\u0000-\u001f]/.test(ctrl));
  assert.equal(M.cleanName(null), "");
  assert.equal(M.cleanName("  王哥  "), "王哥");
});

test("page html contains no raw control characters (template-escape guard)", () => {
  const bad = [...PAGE_HTML].filter((c) => { const n = c.charCodeAt(0); return n < 32 && c !== "\n" && c !== "\t"; });
  assert.equal(bad.length, 0, "control chars break browser regex parsing");
  assert.ok(PAGE_HTML.includes('id="achGrid"') && PAGE_HTML.includes('id="shareCanvas"'));
  assert.ok(PAGE_HTML.includes('rel="manifest"') && PAGE_HTML.includes('og:image'));
});

test("meta: pre-Case-4 saves migrate without losing unlocks", () => {
  const old = M.sanitizeMeta({
    v: 1,
    unlocked: { triple: 1700000000000, "first-solve": 1700000000000 },
    best: { "stolen-presents": 175, "missing-star": 160, "sabotaged-sleigh": 150 },
    solves: { "stolen-presents": 2, "missing-star": 1, "sabotaged-sleigh": 1 },
    lastResult: { caseId: "sabotaged-sleigh", score: 150, clues: 4, cluesTotal: 4, hints: 0, accusationsLeft: 3, at: 1700000000000 },
  });
  assert.ok(old.unlocked.triple > 0, "earned Saviour is kept");
  assert.equal(old.best["carol-catastrophe"], undefined);
  assert.equal(old.lastResult.caseId, "sabotaged-sleigh");
  // Case 4 result is accepted and caption names it.
  const cap = M.shareCaption(result({ caseId: "carol-catastrophe" }), "王哥");
  assert.match(cap, /Case IV · The Carol Catastrophe/);
  const m2 = M.sanitizeMeta({ lastResult: { caseId: "carol-catastrophe", score: 180, clues: 5, cluesTotal: 5 } });
  assert.equal(m2.lastResult.caseId, "carol-catastrophe");
});
