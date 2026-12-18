// Raven's Christmas Case — pure case engine (formal version, 2026-12-12)
// engine.reply(state, text) -> { state, reply, event }
// No I/O, no globals mutated. The LLM layer (server-side, optional) may only
// rephrase free-form interrogation using facts from cases.js; clue discovery,
// scoring and accusations are decided here so the game can never contradict
// itself or invent evidence.

import { CASES, getCase } from "./cases.js";

export const SCORE = { start: 100, clue: 10, statement: 5, hint: -5, wrong: -20, correct: 50 };

export function newState() {
  return {
    phase: "lobby", // lobby | playing | solved | failed
    caseId: null,
    score: SCORE.start,
    cluesFound: [], // location ids
    statementsHeard: [], // suspect ids
    hintsUsed: 0,
    accusationsLeft: 3,
    turns: 0,
    startedAt: null,
    solvedCases: [],
  };
}

const ZH_ALIASES = [["开始", " start "], ["帮助", " help "], ["案件", " cases "], ["提示", " hint "], ["重开", " restart "], ["指认", " accuse "], ["盘问", " ask "], ["搜查", " examine "]];
const norm = (s) => {
  let t = String(s || "").toLowerCase();
  for (const [zh, en] of ZH_ALIASES) t = t.split(zh).join(en);
  return t.replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
};
const has = (text, words) => words.some((w) => new RegExp(`\\b${w}\\b`).test(text));
// Whole-word/phrase match: "snow" must not match "snowman", "cut" not "cute".
const keyIn = (text, key) => new RegExp(`\\b${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(text);

function suspectByName(caseData, text) {
  // Earliest mention wins: "ask Rudy about Pip" interrogates Rudy, not Pip.
  let best = null, bestAt = Infinity;
  for (const s of caseData.suspects) {
    const m = text.match(new RegExp(`\\b(${s.id}|${s.name.toLowerCase()})\\b`));
    if (m && m.index < bestAt) { best = s; bestAt = m.index; }
  }
  return best;
}
function locationByText(caseData, text) {
  let best = null, bestAt = Infinity;
  for (const l of caseData.locations) {
    for (const k of [...l.keys, l.id]) {
      const m = text.match(new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`));
      if (m && m.index < bestAt) { best = l; bestAt = m.index; }
    }
  }
  return best;
}

// Repair any state that arrives damaged (old saves, tampered localStorage,
// partial API payloads) instead of crashing on it.
export function sanitizeState(prev) {
  const base = newState();
  if (!prev || typeof prev !== "object" || Array.isArray(prev)) return base;
  const c = getCase(prev.caseId);
  const phases = ["lobby", "playing", "solved", "failed"];
  base.phase = phases.includes(prev.phase) && (prev.phase === "lobby" || c) ? prev.phase : "lobby";
  base.caseId = base.phase === "lobby" ? null : c.id;
  const num = (v, d) => (Number.isFinite(v) ? v : d);
  base.score = Math.max(-100, Math.min(300, Math.round(num(prev.score, SCORE.start))));
  const cleanIds = (v, allowed) => (Array.isArray(v) ? [...new Set(v.filter((id) => allowed.includes(id)))] : []);
  base.cluesFound = c ? cleanIds(prev.cluesFound, c.locations.map((l) => l.id)) : [];
  base.statementsHeard = c ? cleanIds(prev.statementsHeard, c.suspects.map((x) => x.id)) : [];
  base.solvedCases = cleanIds(prev.solvedCases, CASES.map((x) => x.id));
  base.hintsUsed = Math.max(0, Math.min(c ? c.hints.length : 3, Math.floor(num(prev.hintsUsed, 0))));
  base.accusationsLeft = Math.max(0, Math.min(3, Math.floor(num(prev.accusationsLeft, 3))));
  base.turns = Math.max(0, Math.floor(num(prev.turns, 0)));
  base.startedAt = Number.isFinite(prev.startedAt) ? prev.startedAt : null;
  return base;
}

function briefing(c) {
  const names = c.suspects.map((s) => `${s.name} (${s.role})`).join(", ");
  const places = c.locations.map((l) => l.name.replace(/^the /, "")).join(", ");
  return [
    `🦉 ${c.title}`,
    c.brief,
    `Suspects: ${names}.`,
    `You can ASK a suspect (e.g. "ask Rudy about the sleigh"), EXAMINE a place (${places}), check your CASE FILE, take a HINT (-5), or ACCUSE a suspect when you're sure (3 tries).`,
    `Score starts at 100. Clues +10, statements +5, wrong accusation -20.`,
  ].join("\n\n");
}

function caseFile(state, c) {
  const lines = [`🗂 Case file — ${c.title}`, `Score: ${state.score} · Accusations left: ${state.accusationsLeft}`];
  lines.push(
    state.statementsHeard.length
      ? "Statements heard: " + state.statementsHeard.map((id) => c.suspects.find((s) => s.id === id)?.name).filter(Boolean).join(", ")
      : "Statements heard: none yet — ASK a suspect."
  );
  if (state.cluesFound.length) {
    lines.push("Clues:");
    for (const id of state.cluesFound) {
      const loc = c.locations.find((l) => l.id === id);
      if (loc) lines.push(`• ${loc.name}: ${loc.clue}`);
    }
  } else lines.push("Clues: none yet — EXAMINE a place.");
  return lines.join("\n");
}

export function reply(prevState, rawText, now = Date.now()) {
  const state = sanitizeState(prevState);
  const text = norm(rawText);
  state.turns += 1;
  const done = (replyText, event = "message") => ({ state, reply: replyText, event });

  if (!text) return done("Say START to open a case, or HELP for how to play.");

  if (has(text, ["help", "rules"]) || (has(text, ["how", "play"]) && state.phase === "lobby")) {
    return done(
      "🦉 Raven's Christmas Case — a mystery you solve in your browser.\n\nText START to open Case 1, or CASES to see all four cases. In a case: ASK <suspect> about <topic>, EXAMINE <place>, CASE FILE, HINT, ACCUSE <suspect>. No app, no signup — just text."
    );
  }
  if (has(text, ["cases", "list"])) {
    return done(
      "🦉 Open cases:\n" +
        CASES.map((c, i) => `${i + 1}. ${c.title.replace(/^Case \d+ · /, "")}${state.solvedCases.includes(c.id) ? " ✓ solved" : ""}`).join("\n") +
        "\n\nText CASE 1, CASE 2 or CASE 3 to begin."
    );
  }
  if (has(text, ["restart", "reset"])) {
    const solved = state.solvedCases;
    const fresh = newState();
    fresh.solvedCases = solved;
    return { state: fresh, reply: "Case file wiped. Text START or CASES to begin again.", event: "restart" };
  }

  // Start / pick a case
  const caseNum = text.match(/\bcase\s*(\d+)\b/);
  if (caseNum && (Number(caseNum[1]) < 1 || Number(caseNum[1]) > CASES.length)) {
    return done("That case doesn't exist. Text CASES to see the list.");
  }
  const caseMatch = text.match(/\bcase\s*(\d+)\b/);
  if (has(text, ["start", "begin"]) || caseMatch) {
    const idx = caseMatch ? Number(caseMatch[1]) - 1 : 0;
    const c = getCase(idx);
    if (!c) return done("That case doesn't exist. Text CASES to see the list.");
    state.phase = "playing";
    state.caseId = c.id;
    state.score = SCORE.start;
    state.cluesFound = [];
    state.statementsHeard = [];
    state.hintsUsed = 0;
    state.accusationsLeft = 3;
    state.startedAt = now;
    return done(briefing(c), "case_started");
  }

  if (state.phase === "lobby") {
    return done("🦉 Raven is waiting. Text START to open Case 1, CASES to see all four, or HELP.");
  }
  const c = getCase(state.caseId);
  if (!c) return done("This case file is missing. Text RESTART.");

  if (state.phase === "solved" || state.phase === "failed") {
    return done(
      state.phase === "solved"
        ? "That case is closed, detective. Text CASES for the next one, or RESTART."
        : "That case went cold. Text START to try again, or CASES for another."
    );
  }

  if (has(text, ["case", "file", "clues", "notes", "score", "evidence"])) {
    return done(caseFile(state, c), "case_file");
  }

  if (has(text, ["hint"])) {
    if (state.hintsUsed >= c.hints.length) {
      return done(`💡 Raven shakes her head: no more hints for this case, detective. The evidence is all here. (Score: ${state.score})`, "hint");
    }
    const hint = c.hints[state.hintsUsed];
    state.hintsUsed += 1;
    state.score += SCORE.hint;
    return done(`💡 Raven whispers: ${hint}\n(Score: ${state.score})`, "hint");
  }

  // Accuse
  if (has(text, ["accuse", "accused", "did it", "culprit", "guilty", "thief"])) {
    const suspect = suspectByName(c, text);
    if (!suspect) return done(`Accuse whom? ${c.suspects.map((s) => s.name).join(", ")} — e.g. "accuse ${c.suspects[0].name}".`);
    if (suspect.id === c.culprit) {
      state.score += SCORE.correct;
      state.phase = "solved";
      if (!state.solvedCases.includes(c.id)) state.solvedCases.push(c.id);
      const mins = state.startedAt ? Math.max(1, Math.round((now - state.startedAt) / 60000)) : null;
      return done(
        `🎄 Correct, detective! ${c.solution}\n\nFinal score: ${state.score}${mins ? ` · solved in about ${mins} min` : ""} · clues found: ${state.cluesFound.length}/${c.locations.length}.\nText CASES for the next case.`,
        "solved"
      );
    }
    state.accusationsLeft -= 1;
    state.score += SCORE.wrong;
    if (state.accusationsLeft <= 0) {
      state.phase = "failed";
      return done(
        `❌ ${suspect.name} is innocent — and that was your last accusation. The trail goes cold.\n\nWhat really happened: ${c.solution}\n\nFinal score: ${state.score}. Text START to try again.`,
        "failed"
      );
    }
    return done(
      `❌ ${suspect.name} is innocent. Raven shakes her head: "Evidence first, detective." ${state.accusationsLeft} accusation${state.accusationsLeft === 1 ? "" : "s"} left. (Score: ${state.score})`,
      "wrong_accusation"
    );
  }

  // Examine a place
  if (has(text, ["examine", "search", "look", "check", "inspect", "visit", "go"])) {
    const loc = locationByText(c, text);
    if (!loc) {
      return done(`Examine where? Places: ${c.locations.map((l) => l.name).join(", ")}.`);
    }
    if (state.cluesFound.includes(loc.id)) {
      return done(`🔍 ${loc.name} — already examined.\n${loc.clue}`);
    }
    state.cluesFound.push(loc.id);
    state.score += SCORE.clue;
    return done(`🔍 You examine ${loc.name}.\n${loc.clue}\n(+10 · Score: ${state.score})`, "clue");
  }

  // Ask / interrogate a suspect (free-form topic matching against established facts)
  const suspect = suspectByName(c, text);
  if (suspect) {
    const firstTime = !state.statementsHeard.includes(suspect.id);
    const fact = suspect.facts.find((f) => f.keys.some((k) => keyIn(text, k)));
    if (firstTime) {
      state.statementsHeard.push(suspect.id);
      state.score += SCORE.statement;
    }
    const parts = [];
    if (firstTime || !fact) parts.push(suspect.alibi);
    if (fact) parts.push(fact.text);
    if (!fact && !firstTime) {
      parts.push(
        `Raven notes: that detail hasn't been established. Ask ${suspect.name} about something in the case — or EXAMINE a place.`
      );
    }
    if (firstTime) parts.push(`(+5 · Score: ${state.score})`);
    return done(parts.join("\n\n"), fact ? "fact" : "statement");
  }

  // Location mentioned without a verb still counts as examining
  const loc = locationByText(c, text);
  if (loc) return reply(prevState, `examine ${loc.id}`, now);

  return done(
    `🦉 Raven tilts her head. Try: ASK ${c.suspects.map((s) => s.name).join(" / ")} about a topic, EXAMINE ${c.locations.map((l) => l.name.replace(/^the /, "")).join(" / ")}, CASE FILE, HINT, or ACCUSE <name>.`
  );
}

// Facts the LLM layer is allowed to use for free-form interrogation of one
// suspect. Anything outside this list must be answered "not established".
export function establishedFacts(rawState) {
  const state = sanitizeState(rawState);
  const c = getCase(state.caseId);
  if (!c) return null;
  return {
    caseTitle: c.title,
    brief: c.brief,
    suspects: c.suspects.map((s) => ({
      name: s.name,
      role: s.role,
      alibi: s.alibi,
      facts: s.facts.map((f) => f.text),
    })),
    cluesFound: state.cluesFound.map((id) => c.locations.find((l) => l.id === id)?.clue).filter(Boolean),
  };
}
