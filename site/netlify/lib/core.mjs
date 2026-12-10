// Shared server-side code for the "Ask the experts" Netlify Functions:
// password check, daily spending cap, prompt assembly and streaming Claude calls.
import Anthropic from "@anthropic-ai/sdk";
import { timingSafeEqual, createHash } from "node:crypto";
import { SHARED, AGENTS } from "./agents-data.mjs";

export { AGENTS };

// Agent "brain" → Claude model ID.
export const MODEL_IDS = {
  opus: "claude-opus-5-5",
  sonnet: "claude-sonnet-5-5",
  haiku: "claude-haiku-5-5",
};
// USD per million tokens, used only to estimate spend for the daily cap.
const PRICES = {
  "claude-opus-5-5": { in: 4, out: 20, cacheRead: 0.2, cacheWrite: 5 },
  "claude-sonnet-5-5": { in: 2, out: 10, cacheRead: 0.1, cacheWrite: 2.5 },
  "claude-haiku-5-5": { in: 0.1, out: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
};
// Models that accept the server-side refusal fallback.
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-sonnet-5-5"]);

export const LIMITS = {
  questionChars: 4000,
  answerChars: 12000,
  maxTeamExperts: 5,
};

const env = (k, d) => (process.env[k] ?? "").trim() || d;

// ---------- test hooks ----------
// Reads ANTHROPIC_API_KEY. A hard time limit and one retry, so a stuck call fails instead of hanging.
let clientFactory = () => new Anthropic({ timeout: 120_000, maxRetries: 1 });
let storeFactory = async () => {
  const { getStore } = await import("@netlify/blobs");
  return getStore("ask-usage");
};
export function _setTestHooks({ client, store } = {}) {
  if (client) clientFactory = () => client;
  if (store) storeFactory = async () => store;
}

// ---------- HTTP helpers ----------
export const json = (status, data) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export async function readJson(req) {
  if (req.method !== "POST") return [null, json(405, { error: "Use POST." })];
  try { return [await req.json(), null]; } catch { return [null, json(400, { error: "Body must be JSON." })]; }
}

// ---------- password ----------
const digest = (s) => createHash("sha256").update(String(s)).digest();
/** Returns an error Response, or null when the request may proceed. */
export function checkSetup(req) {
  if (!env("ANTHROPIC_API_KEY")) return json(503, { error: "The site owner has not set ANTHROPIC_API_KEY in Netlify yet." });
  const expected = env("TEAM_PASSWORD");
  if (!expected) return json(503, { error: "The site owner has not set TEAM_PASSWORD in Netlify yet, so asking is switched off." });
  const given = req.headers.get("x-team-password") || "";
  if (!timingSafeEqual(digest(given), digest(expected))) return json(401, { error: "Wrong password." });
  return null;
}

// ---------- daily spending cap ----------
const today = () => new Date().toISOString().slice(0, 10); // UTC day
export const dailyBudget = () => Number(env("DAILY_BUDGET_USD", "5")) || 5;

export async function spentToday() {
  const store = await storeFactory();
  const rec = await store.get(`spend-${today()}`, { type: "json" });
  return rec?.usd ?? 0;
}
/** Returns an error Response when today's budget is used up, else null. */
export async function checkBudget() {
  try {
    const spent = await spentToday();
    if (spent >= dailyBudget()) {
      return json(429, { error: `The shared daily limit of $${dailyBudget().toFixed(2)} has been reached, so asking is paused for everyone. It resets at midnight UTC (7 pm US Eastern in winter, 8 pm in summer).` });
    }
    return null;
  } catch (e) {
    console.error("usage store unavailable", e);
    return json(503, { error: "Usage tracking is unavailable, so asking is paused to protect the budget." });
  }
}
export function costOf(model, u = {}) {
  const p = PRICES[model] ?? PRICES["claude-opus-5-5"];
  return ((u.input_tokens ?? 0) * p.in + (u.output_tokens ?? 0) * p.out +
    (u.cache_read_input_tokens ?? 0) * p.cacheRead + (u.cache_creation_input_tokens ?? 0) * p.cacheWrite) / 1e6;
}
async function recordSpend(usd) {
  try {
    const store = await storeFactory();
    const key = `spend-${today()}`;
    const rec = (await store.get(key, { type: "json" })) ?? { usd: 0, calls: 0 };
    await store.setJSON(key, { usd: rec.usd + usd, calls: rec.calls + 1 });
  } catch (e) {
    console.error("could not record spend", e);
  }
}

// ---------- prompts ----------
const WEB_MODE = `# Web mode (read this first)
You are answering through the PaperCups21 website, not inside Claude Code. In this mode:
- You cannot read files, run scripts, search the web or call other agents. The research pack, your skills and your knowledge folder are already included in this prompt; treat them as what you would have read.
- If your instructions say to run the profit-model script, do the arithmetic yourself from docs/05, show the formula, and label results "computed here".
- Do not claim to have checked a website, called anyone or edited a document.
- Keep the answer focused: lead with the bottom line, then the reasons and numbers. Aim for under 450 words unless the question needs more.
- Label every number: (verified: source), (from docs/NN) or (assumption).`;

/** System prompt blocks: shared research (cached) + this agent's own material (cached). */
export function systemFor(agentId, extra = "") {
  const a = AGENTS[agentId];
  const knowledge = a.knowledge.length
    ? a.knowledge.map((k) => `<file path="knowledge/${a.id}/${k.path}">\n${k.text}\n</file>`).join("\n\n")
    : "(Your knowledge folder has no documents yet, only its README. Rely on the research pack and say so when that matters.)";
  const own = [
    WEB_MODE,
    `# Your agent definition (${a.id})\n${a.instructions}`,
    ...a.skills.map((s) => `<skill name="${s.name}">\n${s.text}\n</skill>`),
    `# Your knowledge folder (knowledge/${a.id}/). Newer material here overrides docs/.\n${knowledge}`,
    extra,
  ].filter(Boolean).join("\n\n");
  return [
    { type: "text", text: SHARED, cache_control: { type: "ephemeral" } },
    { type: "text", text: own, cache_control: { type: "ephemeral" } },
  ];
}

export function cleanText(s, max) {
  return String(s ?? "").replace(/\u0000/g, "").trim().slice(0, max);
}

function baseParams(model) {
  return FALLBACK_MODELS.has(model)
    ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }
    : {};
}

/** One non-streaming call (used for the team plan). Records spend. */
export async function createMessage({ model, system, messages, maxTokens, effort, format, signal }) {
  const client = clientFactory();
  const msg = await client.beta.messages.create({
    model, max_tokens: maxTokens, system, messages,
    output_config: { effort, ...(format ? { format } : {}) },
    ...baseParams(model),
  }, { signal });
  const usd = costOf(model, msg.usage);
  await recordSpend(usd);
  return { msg, usd };
}

/**
 * Stream a Claude answer to the browser as newline-delimited JSON:
 *   {"type":"text","text":"..."}  ...  {"type":"done","usd":0.01,"model":"..."}  or {"type":"error","error":"..."}
 */
export function streamAnswer({ model, system, messages, maxTokens, effort, signal }) {
  const enc = new TextEncoder();
  let stream = null;   // the Claude stream, so a cancelled browser request stops the paid call
  let closed = false;
  let usage = {}; // running token counts, so a stopped answer still counts toward the daily limit
  const stop = () => { closed = true; try { stream?.abort(); } catch { /* already finished */ } };
  signal?.addEventListener?.("abort", stop);
  const body = new ReadableStream({
    cancel: stop,
    async start(controller) {
      const send = (o) => { if (!closed) controller.enqueue(enc.encode(JSON.stringify(o) + "\n")); };
      // Keep-alive while Claude is thinking, so the browser can tell a slow answer from a dead connection.
      const ping = setInterval(() => send({ type: "ping" }), 10_000);
      try {
        const client = clientFactory();
        stream = client.beta.messages.stream({
          model, max_tokens: maxTokens, system, messages,
          output_config: { effort },
          ...baseParams(model),
        });
        for await (const event of stream) {
          if (event.type === "message_start") usage = { ...event.message.usage };
          else if (event.type === "message_delta" && event.usage) usage = { ...usage, ...event.usage };
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            send({ type: "text", text: event.delta.text });
          }
        }
        const final = await stream.finalMessage();
        const usd = costOf(model, final.usage);
        await recordSpend(usd);
        if (final.stop_reason === "refusal") send({ type: "text", text: "\n\n_(The model declined to answer this request.)_" });
        if (final.stop_reason === "max_tokens") send({ type: "text", text: "\n\n_(Answer cut off at the length limit.)_" });
        send({ type: "done", usd, model: final.model });
      } catch (e) {
        if (closed) { await recordSpend(costOf(model, usage)); return; } // stopped by the browser: count what was used
        console.error("Claude call failed", e);
        const status = e?.status;
        const msg = status === 429 ? "Claude is rate-limited right now. Try again in a minute."
          : status === 401 ? "The Anthropic API key in Netlify is invalid."
          : status >= 500 ? "Claude is temporarily unavailable. Try again shortly."
          : "The request to Claude failed.";
        send({ type: "error", error: msg });
      } finally {
        clearInterval(ping);
        signal?.removeEventListener?.("abort", stop);
        if (!closed) { closed = true; controller.close(); }
      }
    },
  });
  return new Response(body, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" },
  });
}

export const modelFor = (agentId) => MODEL_IDS[AGENTS[agentId]?.model] ?? MODEL_IDS.sonnet;
export const effortDefault = () => env("EXPERT_EFFORT", "medium");
