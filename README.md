# Raven's Christmas Case

A Christmas mystery you play right in your browser. No download, no signup:
interrogate three suspects (Pip the elf, Rudy the reindeer, Frosty the
snowman), examine the scene, find the clues, accuse the culprit. Four cases,
scoring, hints, achievements, a case file that tracks everything you've
learned, and a 7-language UI.

Built for **Merry Shipmas 2026** (Dec 12–19) — **Open build**.

Play it now: https://wang1a1a.github.io/ravens-christmas-case/

Demo video (35s): [demo.mp4](demo.mp4)

## How it works

```
player types in the browser (START, "ask Rudy where he was at midnight", …)
  → case engine (src/engine.js — pure, deterministic, unit-tested)
      · clues, scoring and accusations are decided here, never by the LLM
      · suspects only state established facts from src/cases.js
  → optional LLM layer (src/llm.js) phrases free-form interrogation answers
      · may only use the case file; unknown details = "not established"
      · falls back to the engine reply if no key / on any error
  → reply rendered in the in-page case file
```

The whole game runs in-browser at the public link above, with a trophy
room / achievements, a shareable result card, and PWA install. Each case
takes about 5 minutes.

## Run locally

```bash
npm test          # engine tests
npm run dev       # http://localhost:8787
```

## Version log

- **v2 — 2026-12-14:** feedback round shipped — start screen states
  "~5 minutes per case", how-to-play simplified to "Ask. Examine. Accuse."
- **v1.0 — 2026-12-12 (day 1):** formal build written fresh after kickoff.
  Four cases, fact-grounded engine + tests, public page with the full
  game playable in the browser, optional LLM interrogation layer.
