// Raven's Christmas Case — Cloudflare Worker (formal version, 2026-12-12)
// Routes:
//   GET  /              public page (how to play + Linq number + web demo)
//   GET  /health        liveness + config status (no secrets)
//   POST /api/chat      web demo {text, state} -> {reply, state, event}
//   POST /webhook/linq  Linq inbound message -> engine -> Linq reply API
// State: KV binding GAME_STATE if present, else in-memory (per isolate).
// Secrets (worker env, never in code): LINQ_API_KEY, OPENAI_API_KEY (optional),
// LINQ_NUMBER (display), LINQ_FROM_NUMBER (sender for new chats).

import { newState, reply } from "./engine.js";
import { maybeEnhance } from "./llm.js";
import { PAGE_HTML } from "./page.js";

const memory = new Map();

async function loadState(env, key) {
  if (env.GAME_STATE) {
    const raw = await env.GAME_STATE.get(key);
    return raw ? JSON.parse(raw) : newState();
  }
  return memory.get(key) || newState();
}
async function saveState(env, key, state) {
  if (env.GAME_STATE) await env.GAME_STATE.put(key, JSON.stringify(state), { expirationTtl: 60 * 60 * 24 * 14 });
  else memory.set(key, state);
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });

// Tolerant extraction of Linq webhook payloads (verify exact shape against
// Linq docs/dashboard once the sandbox exists; log unknown shapes).
export function parseLinqInbound(payload) {
  const d = payload?.data || payload?.message || payload || {};
  const text =
    d.text ||
    d.body ||
    d.message?.text ||
    d.parts?.find((p) => p.type === "text")?.value ||
    d.content ||
    "";
  const from = d.from || d.sender || d.from_number || d.handle || d.chat?.participants?.[0] || "";
  const chatId = d.chat_id || d.chatId || d.chat?.id || payload?.chat_id || "";
  return { text: String(text || ""), from: String(from || ""), chatId: String(chatId || "") };
}

async function sendLinqReply(env, chatId, text) {
  if (!env.LINQ_API_KEY || !chatId) return { sent: false, reason: "no key or chat id" };
  const res = await fetch(`https://api.linqapp.com/api/partner/v3/chats/${encodeURIComponent(chatId)}/messages`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${env.LINQ_API_KEY}` },
    body: JSON.stringify({ message: { parts: [{ type: "text", value: text }] } }),
  });
  return { sent: res.ok, status: res.status };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return json({
        ok: true,
        service: "ravens-christmas-case",
        linqConfigured: Boolean(env.LINQ_API_KEY),
        linqNumberSet: Boolean(env.LINQ_NUMBER),
        llmConfigured: Boolean(env.OPENAI_API_KEY),
        kv: Boolean(env.GAME_STATE),
      });
    }

    if (url.pathname === "/" && request.method === "GET") {
      const number = env.LINQ_NUMBER || "Number coming today — play the web demo below";
      const note = env.LINQ_NUMBER
        ? "Inbound-first: you text first, Raven replies. Standard messaging rates may apply."
        : "The Linq texting number is being set up on day 1 of the hackathon; the web demo below uses the identical engine.";
      return new Response(PAGE_HTML.replace("__LINQ_NUMBER__", number).replace("__LINQ_NOTE__", note), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const result = reply(body.state || newState(), body.text || "");
      const text = await maybeEnhance(env, result.state, body.text || "", result.reply);
      return json({ reply: text, state: result.state, event: result.event });
    }

    if (url.pathname === "/webhook/linq" && request.method === "POST") {
      const payload = await request.json().catch(() => ({}));
      const { text, from, chatId } = parseLinqInbound(payload);
      if (!text) return json({ ok: true, ignored: "no text in payload" });
      const key = `player:${from || chatId || "unknown"}`;
      const state = await loadState(env, key);
      const result = reply(state, text);
      const replyText = await maybeEnhance(env, result.state, text, result.reply);
      await saveState(env, key, result.state);
      const sent = await sendLinqReply(env, chatId, replyText);
      return json({ ok: true, event: result.event, replySent: sent.sent });
    }

    return json({ error: "not found" }, 404);
  },
};
