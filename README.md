# Raven's Christmas Case

A Christmas mystery you solve by texting. No app, no signup: text Raven the
detective crow, interrogate three suspects (Pip the elf, Rudy the reindeer,
Frosty the snowman), examine the scene, find the clues, accuse the culprit.
Four cases, scoring, hints, a case file that tracks everything you've learned.

Built for **Merry Shipmas 2026** (Dec 12–19) — main challenge **Linq · One Text Away**.

## How it works

```
player texts Linq number
  → Linq webhook (POST /webhook/linq)
  → case engine (src/engine.js — pure, deterministic, unit-tested)
      · clues, scoring and accusations are decided here, never by the LLM
      · suspects only state established facts from src/cases.js
  → optional LLM layer (src/llm.js) phrases free-form interrogation answers
      · may only use the case file; unknown details = "not established"
      · falls back to the engine reply if no key / on any error
  → reply sent back through the Linq API
```

The public page (`GET /`) shows how to play, the Linq number, and a web demo
running the identical engine (`POST /api/chat`).

## Run locally

```bash
npm test          # engine tests
npm run dev       # http://localhost:8787
```

## Deploy (Cloudflare Worker)

```bash
npx wrangler deploy
npx wrangler secret put LINQ_API_KEY
# optional: OPENAI_API_KEY, and a GAME_STATE KV namespace for per-player state
```

Then subscribe the Linq webhook to `https://<worker>/webhook/linq`
(event: message received). Inbound-first: the player always texts first.

## Version log

- **v1.0 — 2026-12-12 (day 1):** formal build written fresh after kickoff.
  Four cases, fact-grounded engine + tests, public page with web demo,
  Linq webhook endpoint, optional LLM interrogation layer.
