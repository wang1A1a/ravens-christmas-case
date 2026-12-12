import { test } from "node:test";
import assert from "node:assert/strict";
import { newState, reply } from "../src/engine.js";
import { CASES } from "../src/cases.js";

const play = (msgs, s = newState()) => {
  const out = [];
  for (const m of msgs) { const r = reply(s, m); s = r.state; out.push(r); }
  return { state: s, out };
};

// Key clue path per case (locations that incriminate the culprit)
const KEY_CLUES = {
  "stolen-presents": ["examine the vault", "examine the stable", "examine the courtyard"],
  "missing-star": ["examine the tree", "examine the snow", "examine the workshop"],
  "sabotaged-sleigh": ["examine the hangar", "examine the straps", "examine the compass", "examine the flask"],
  "carol-catastrophe": ["examine the bells", "examine the sheets", "examine the desk", "examine the programme"],
};
const WRONG = { rudy: "Pip", pip: "Rudy", frosty: "Pip" };

for (const [i, c] of CASES.entries()) {
  test(`case ${i + 1} (${c.id}) full playthrough to correct accusation`, () => {
    const culpritName = c.suspects.find((s) => s.id === c.culprit).name;
    const msgs = [
      `case ${i + 1}`,
      ...c.suspects.map((s) => `ask ${s.name}`),
      ...KEY_CLUES[c.id],
      "case file",
      "hint",
      `accuse ${WRONG[c.culprit]}`,
      `accuse ${culpritName}`,
    ];
    const { state, out } = play(msgs);
    assert.equal(out[0].event, "case_started");
    assert.equal(out.at(-2).event, "wrong_accusation");
    assert.equal(out.at(-1).event, "solved");
    assert.equal(state.phase, "solved");
    assert.ok(state.solvedCases.includes(c.id));
    // 100 + 3 statements*5 + clues*10 - hint 5 - wrong 20 + correct 50
    assert.equal(state.score, 100 + 15 + KEY_CLUES[c.id].length * 10 - 5 - 20 + 50);
    assert.equal(state.accusationsLeft, 2);
  });

  test(`case ${i + 1} every location examinable exactly once for score`, () => {
    const msgs = [`case ${i + 1}`, ...c.locations.map((l) => `examine ${l.id}`), ...c.locations.map((l) => `examine ${l.id}`)];
    const { state, out } = play(msgs);
    assert.equal(state.cluesFound.length, c.locations.length);
    assert.equal(state.score, 100 + c.locations.length * 10);
    assert.equal(out.filter((r) => r.event === "clue").length, c.locations.length);
  });
}

test("all four cases solved in one session, solved list accumulates", () => {
  const { state } = play([
    "start", "accuse Rudy",
    "case 2", "accuse Pip",
    "case 3", "accuse Frosty",
    "case 4", "accuse Pip",
    "cases",
  ]);
  assert.deepEqual(state.solvedCases, CASES.map((c) => c.id));
});

test("boundaries: empty, garbage, unknown place/topic, accuse nobody", () => {
  const { state, out } = play(["", "xyzzy", "start", "examine the moon", "ask Pip about the dragon", "accuse", "case 9"]);
  assert.match(out[0].reply, /START/);
  assert.equal(state.phase, "playing"); // case 9 must not crash or reset
  assert.equal(state.accusationsLeft, 3);
  assert.equal(state.score, 105); // only first statement +5
});

test("hint exhaustion: no infinite score drain", () => {
  const { state, out } = play(["start", "hint", "hint", "hint", "hint", "hint"]);
  assert.equal(state.score, 100 - 15); // 3 hints in case 1
  assert.match(out.at(-1).reply, /no more hints/i);
});

test("help works mid-case", () => {
  const { out } = play(["start", "help"]);
  assert.match(out[1].reply, /ASK|EXAMINE/);
});

test("restart mid-case wipes progress; failed case can restart via START", () => {
  const a = play(["start", "examine vault", "restart"]);
  assert.equal(a.state.phase, "lobby");
  assert.equal(a.state.cluesFound.length, 0);
  const b = play(["start", "accuse Pip", "accuse Pip", "accuse Pip", "start", "accuse Rudy"]);
  assert.equal(b.out[3].event, "failed");
  assert.equal(b.state.phase, "solved");
});

test("solved/failed phase rejects gameplay commands gracefully", () => {
  const { out } = play(["start", "accuse Rudy", "examine vault", "hint"]);
  assert.match(out[2].reply, /closed|CASES/);
  assert.match(out[3].reply, /closed|CASES/);
});
