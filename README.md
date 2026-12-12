# Raven's Christmas Case

A Christmas mystery you solve by texting. Twelve presents are missing, three
suspects are near the vault, and one of them is lying about where they were at
midnight.

**Play it:** open `index.html` (or the GitHub Pages site) and text Raven.
No app, no signup.

## How to play

1. Text **START** — Raven briefs you on the case.
2. **Ask** the suspects anything, e.g. `ask Rudy about the sleigh`.
3. **Examine** places, e.g. `examine the vault`, `examine the stable`.
4. Check your **case file**, take a **hint** (-5), and **accuse** a suspect
   when you're sure. Three accusations per case.

Scoring: start at 100, clues +10, new statements +5, wrong accusation -20,
solving the case +50. Three cases: *The Stolen Presents*, *The Missing Star*,
*The Sabotaged Sleigh*.

## Architecture

- `src/cases.js` — every fact the game can state lives here: suspects, alibis,
  locations, clues, solutions.
- `src/engine.js` — a pure, deterministic case engine
  (`reply(prevState, text) -> { state, reply, event }`). Clue discovery,
  scoring and accusations are decided here, so the game can never contradict
  itself or invent evidence.
- `src/page.js` — the public page (key art embedded, no external assets).
- `src/worker.js` — Cloudflare Worker edition: `GET /`, `POST /api/chat`,
  `POST /webhook/linq` (Linq inbound message -> engine -> Linq reply API).
- `src/llm.js` — optional LLM layer that may only *rephrase* interrogation
  answers from established facts; it can never invent evidence, and the engine
  reply is the fallback.
- `scripts/build-static.js` — builds the single-file static edition
  (`index.html`) with cases + engine inlined; chat runs locally in the browser
  and progress persists in `localStorage`.

Run the tests with `npm test` (Node's built-in test runner, no dependencies).

## Merry Shipmas / Linq

Built during **Merry Shipmas** (December 12–19, 2026) for the
**Linq · One Text Away** challenge: a complete game that works over plain
text messages — inbound-first, no download, no account. The web edition above
runs the identical engine as the texting edition; Raven's texting number goes
live as soon as the Linq sandbox is provisioned.
