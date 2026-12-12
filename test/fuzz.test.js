import test from "node:test";
import assert from "node:assert/strict";
import { reply, newState, establishedFacts, sanitizeState } from "../src/engine.js";

// Adversarial regression suite (2026-12-12): fuzz + corrupted saves + semantics.
let seed = 987654321;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const TOKENS = ["start","case","1","2","3","9","cases","help","restart","hint","accuse","pip","rudy","frosty",
  "examine","vault","stable","workshop","courtyard","forest","tree","snow","choir","hangar","straps","compass",
  "flask","ask","about","sleigh","nose","glow","file","clues","score","guilty","look","check","go","xyzzy",
  "🎄","<script>alert(1)</script>","中文","", "a".repeat(3000), "case1", "snowman", "cute"];

function assertSane(st) {
  assert.ok(Number.isFinite(st.score) && st.score >= -100 && st.score <= 300, `score ${st.score}`);
  assert.equal(new Set(st.cluesFound).size, st.cluesFound.length, "dup clues");
  assert.equal(new Set(st.solvedCases).size, st.solvedCases.length, "dup solved");
  assert.ok(st.accusationsLeft >= 0 && st.accusationsLeft <= 3);
  assert.ok(st.hintsUsed >= 0 && st.hintsUsed <= 3);
  assert.ok(["lobby","playing","solved","failed"].includes(st.phase));
}

test("fuzz: 400 random sessions never crash and state stays sane", () => {
  for (let s = 0; s < 400; s++) {
    let st = newState();
    const turns = 1 + Math.floor(rnd() * 30);
    for (let t = 0; t < turns; t++) {
      const text = Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => pick(TOKENS)).join(" ");
      const r = reply(st, text, 1765600000000 + t * 60000);
      assert.ok(typeof r.reply === "string" && r.reply.length > 0);
      st = r.state; assertSane(st); establishedFacts(st);
    }
  }
});

test("corrupted saves are repaired, not crashed on", () => {
  const corrupt = [null, undefined, 42, "x", [], {}, { phase: "playing" },
    { phase: "playing", caseId: "stolen-presents" },
    { phase: "playing", caseId: "stolen-presents", score: "abc", cluesFound: "vault", statementsHeard: null, hintsUsed: NaN },
    { phase: "weird", caseId: "stolen-presents", score: 1e308, cluesFound: ["bogus","vault","vault"], statementsHeard: ["nobody"], solvedCases: ["stolen-presents","stolen-presents"], hintsUsed: -5, accusationsLeft: 99 },
    { phase: "playing", caseId: "missing-star", score: 100, cluesFound: ["vault"], statementsHeard: ["pip"], hintsUsed: 99, accusationsLeft: 0 }];
  for (const st of corrupt) {
    for (const text of ["start","hint","case file","accuse pip","examine vault","ask pip","cases","restart","help","blah"]) {
      const r = reply(st ? JSON.parse(JSON.stringify(st)) : st, text);
      assertSane(r.state);
    }
    establishedFacts(st);
    assertSane(sanitizeState(st));
  }
});

test("earliest-mentioned suspect is the one interrogated/accused", () => {
  let st = reply(newState(), "start").state;
  assert.match(reply(st, "ask rudy about pip").reply, /^Rudy/);
  assert.match(reply(st, "ask frosty about rudy").reply, /^Frosty/);
  assert.equal(reply(st, "accuse rudy and pip").event, "solved");
});

test("whole-word matching: snowman/cute/single do not trigger snow/cut/sing", () => {
  let st = reply(newState(), "case 2").state;
  assert.equal(reply(st, "examine snowman").event, "message");
  st = reply(newState(), "start").state;
  assert.equal(reply(st, "snowman").event, "message");
  assert.equal(reply(st, "the vaultkeeper said hi").event, "message");
  st = reply(newState(), "case 2").state;
  assert.equal(reply(st, "ask pip about a single songbird").event, "statement");
});

test("invalid case numbers and Chinese aliases", () => {
  assert.match(reply(newState(), "case 12").reply, /doesn't exist/);
  assert.match(reply(newState(), "case 0").reply, /doesn't exist/);
  assert.equal(reply(newState(), "开始").event, "case_started");
  let st = reply(newState(), "开始").state;
  assert.equal(reply(st, "提示").event, "hint");
});

test("score farming is impossible: repeats never re-score", () => {
  let st = reply(newState(), "start").state;
  for (const cmd of ["examine vault","examine vault","ask pip","ask pip","hint","hint","hint","hint","hint"]) {
    st = reply(st, cmd).state;
  }
  assert.equal(st.score, 100 + 10 + 5 - 15);
  // wrong accusations are capped at 3, then the case fails and locks
  st = reply(newState(), "start").state;
  st = reply(st, "accuse pip").state;
  st = reply(st, "accuse pip").state;
  const r = reply(st, "accuse pip");
  assert.equal(r.event, "failed");
  assert.equal(reply(r.state, "accuse rudy").event, "message");
  assert.equal(reply(r.state, "examine vault").event, "message");
});
