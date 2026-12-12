import { test } from "node:test";
import assert from "node:assert/strict";
import { newState, reply } from "../src/engine.js";

const play = (msgs) => {
  let s = newState();
  const out = [];
  for (const m of msgs) {
    const r = reply(s, m);
    s = r.state;
    out.push(r);
  }
  return { state: s, out };
};

test("lobby: help, cases, garbage", () => {
  assert.match(reply(newState(), "help").reply, /Raven/);
  assert.match(reply(newState(), "cases").reply, /Stolen Presents/);
  assert.match(reply(newState(), "hello there").reply, /START/);
  assert.match(reply(newState(), "").reply, /START/);
});

test("case 1 full win path", () => {
  const { state, out } = play([
    "START",
    "ask Pip",
    "ask Rudy about the sleigh bells",
    "ask Frosty about the red glow",
    "examine the vault",
    "examine the stable",
    "case file",
    "accuse Rudy",
  ]);
  assert.equal(out[0].event, "case_started");
  assert.equal(out.at(-1).event, "solved");
  assert.equal(state.phase, "solved");
  assert.deepEqual(state.solvedCases, ["stolen-presents"]);
  // 100 + 5*3 statements + 10*2 clues + 50 correct
  assert.equal(state.score, 185);
});

test("case 2 and 3 are winnable", () => {
  assert.equal(play(["case 2", "examine the tree", "accuse Pip"]).state.phase, "solved");
  assert.equal(play(["case 3", "examine the compass", "accuse Frosty"]).state.phase, "solved");
});

test("wrong accusations: -20 each, third fails and reveals solution", () => {
  const { state, out } = play(["start", "accuse Pip", "accuse Frosty", "accuse Pip"]);
  assert.equal(state.phase, "failed");
  assert.match(out.at(-1).reply, /Rudy took the presents/);
  assert.equal(state.score, 100 - 60);
});

test("hint costs 5, repeat clue does not double-score", () => {
  const { state } = play(["start", "hint", "examine vault", "examine vault"]);
  assert.equal(state.score, 100 - 5 + 10);
  assert.equal(state.cluesFound.length, 1);
});

test("free-form question to suspect answers from established facts only", () => {
  const { out } = play(["start", "Rudy, where were you at midnight? Did you fly the sleigh?"]);
  assert.match(out[1].reply, /Sleigh bells|sleigh/i);
  const unknown = play(["start", "ask Pip", "ask Pip about the dragon"]);
  assert.match(unknown.out[2].reply, /hasn't been established/);
});

test("restart clears case but keeps solved list; timer state resets", () => {
  const { state } = play(["start", "accuse Rudy", "restart", "cases"]);
  assert.equal(state.phase, "lobby");
  assert.deepEqual(state.solvedCases, ["stolen-presents"]);
});

test("accuse without a name prompts instead of scoring", () => {
  const { state, out } = play(["start", "accuse"]);
  assert.equal(state.accusationsLeft, 3);
  assert.match(out[1].reply, /Accuse whom/);
});
