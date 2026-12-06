#!/usr/bin/env node
// Ask one PaperCups21 expert agent a question with the Claude Agent SDK.
// Default agent: Walt, the site-and-facilities-manager (site selection, leases, buildout).
//
//   node ask.mjs "Which industrial areas of West Palm Beach should we tour first?"
//   node ask.mjs --dry-run "test"            # load and show the agent, no API call
//   node ask.mjs --agent pricing-strategist "..."   # any agent, by ID or first name
//
// The script loads the agent's Markdown file from ../.claude/agents/, inlines every
// text file from ../knowledge/<agent-id>/ into its system prompt, defines it with the
// SDK's `agents` option and runs the session *as* that agent (`agent` option), like
// `claude --agent <id>`. Tools are read-only: the agent can read, search and research
// but cannot edit files or run arbitrary commands.

import { query } from "@anthropic-ai/claude-agent-sdk";
import { parse as parseYaml } from "yaml";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const AGENTS_DIR = path.join(ROOT, ".claude", "agents");
const KNOWLEDGE_DIR = path.join(ROOT, "knowledge");
const DEFAULT_AGENT = "site-and-facilities-manager"; // Walt
const TEXT_EXT = new Set([".md", ".txt", ".csv", ".json", ".yaml", ".yml", ".tsv", ".html"]);
const MAX_FILE_BYTES = 60_000;
const MAX_TOTAL_BYTES = 200_000;
// Read-only tool approvals. permissionMode "dontAsk" denies anything not listed here.
const ALLOWED_TOOLS = ["Read", "Grep", "Glob", "WebSearch", "WebFetch", "Skill",
  "Bash(python3 .claude/skills/*)"];

function parseArgs(argv) {
  const opts = { agent: DEFAULT_AGENT, dryRun: false, maxTurns: 15, model: undefined, verbose: false };
  const words = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--agent") opts.agent = argv[++i];
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--max-turns") opts.maxTurns = Number(argv[++i]);
    else if (a === "--model") opts.model = argv[++i];
    else if (a === "--verbose" || a === "-v") opts.verbose = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else words.push(a);
  }
  opts.question = words.join(" ").trim();
  return opts;
}

/** Find an agent file by ID (file/name) or by persona first name (e.g. "walt"). */
export function resolveAgentFile(idOrName) {
  const want = idOrName.toLowerCase().replace(/^@?agent-/, "");
  const files = fs.readdirSync(AGENTS_DIR).filter((f) => f.endsWith(".md"));
  const direct = files.find((f) => f.slice(0, -3) === want);
  if (direct) return path.join(AGENTS_DIR, direct);
  for (const f of files) {
    const text = fs.readFileSync(path.join(AGENTS_DIR, f), "utf8");
    const m = text.match(/\*\*Name:\*\* (.+?)\. Introduce/);
    if (m && m[1].toLowerCase().replace(/^dr\.\s*/, "") === want.replace(/^dr\.\s*/, "")) {
      return path.join(AGENTS_DIR, f);
    }
  }
  throw new Error(`No agent "${idOrName}" in .claude/agents/. Try an ID such as ${DEFAULT_AGENT} or a first name such as walt.`);
}

/** Parse YAML frontmatter + Markdown body of an agent file. */
export function loadAgent(file) {
  const text = fs.readFileSync(file, "utf8");
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing YAML frontmatter`);
  const fm = parseYaml(m[1]);
  const toList = (v) => (Array.isArray(v) ? v : String(v ?? "").split(",")).map((s) => String(s).trim()).filter(Boolean);
  const persona = m[2].match(/\*\*Name:\*\* (.+?)\. Introduce/);
  return {
    id: fm.name,
    firstName: persona ? persona[1] : fm.name,
    description: fm.description,
    model: fm.model,
    tools: toList(fm.tools),
    skills: toList(fm.skills),
    body: m[2].trim(),
    file,
  };
}

/** Collect the agent's knowledge folder: text files are inlined, others are listed by path. */
export function loadKnowledge(agentId) {
  const dir = path.join(KNOWLEDGE_DIR, agentId);
  const result = { dir, inlined: [], listed: [], skipped: [] };
  if (!fs.existsSync(dir)) return result;
  let total = 0;
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) { walk(p); continue; }
      const rel = path.relative(ROOT, p);
      const size = fs.statSync(p).size;
      if (!TEXT_EXT.has(path.extname(entry.name).toLowerCase())) { result.listed.push(rel); continue; }
      if (size > MAX_FILE_BYTES || total + size > MAX_TOTAL_BYTES) { result.skipped.push(rel); continue; }
      result.inlined.push({ path: rel, content: fs.readFileSync(p, "utf8") });
      total += size;
    }
  };
  walk(dir);
  return result;
}

export function buildDefinition(agent, knowledge, modelOverride) {
  const parts = [agent.body, "", "---", "",
    `## Knowledge folder contents (preloaded by the SDK runner from \`${path.relative(ROOT, knowledge.dir)}/\`)`];
  if (!knowledge.inlined.length && !knowledge.listed.length) parts.push("(folder missing)");
  for (const f of knowledge.inlined) parts.push("", `### File: ${f.path}`, "```", f.content.trim(), "```");
  if (knowledge.listed.length) parts.push("", "Non-text files (open with the Read tool if relevant):", ...knowledge.listed.map((p) => `- ${p}`));
  if (knowledge.skipped.length) parts.push("", "Large text files not inlined (read them with the Read tool):", ...knowledge.skipped.map((p) => `- ${p}`));
  parts.push("", "The files above are already loaded; you do not need to re-read them unless you need a part that was not inlined.",
    "You are running from a command-line script: answer the user's question directly in Markdown. You have read-only tools.");
  return {
    description: agent.description,
    prompt: parts.join("\n"),
    // The SDK preloads skills through `skills`; 'Skill' in `tools` is deprecated.
    tools: agent.tools.filter((t) => t !== "Skill"),
    skills: agent.skills,
    model: modelOverride || agent.model,
  };
}

function usage() {
  console.log(`Usage: node ask.mjs [--agent <id|first-name>] [--dry-run] [--model opus|sonnet|haiku] [--max-turns N] [-v] "<question>"
Default agent: ${DEFAULT_AGENT} (Walt).`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return usage();
  const agent = loadAgent(resolveAgentFile(opts.agent));
  const knowledge = loadKnowledge(agent.id);
  const definition = buildDefinition(agent, knowledge, opts.model);

  const banner = `${agent.firstName} (${agent.id}) | model: ${definition.model} | skills: ${definition.skills.length} | ` +
    `knowledge: ${knowledge.inlined.length} inlined, ${knowledge.listed.length} listed, ${knowledge.skipped.length} too large`;

  if (opts.dryRun) {
    console.log("DRY RUN: agent loaded, no API call made.\n" + banner);
    console.log(`Agent file:   ${path.relative(ROOT, agent.file)}`);
    console.log(`Tools:        ${definition.tools.join(", ")}`);
    console.log(`Skills:       ${definition.skills.join(", ")}`);
    console.log(`Knowledge:    ${knowledge.inlined.map((f) => f.path).concat(knowledge.listed).join(", ") || "(none)"}`);
    console.log(`Prompt size:  ${definition.prompt.length} characters`);
    console.log(`Question:     ${opts.question || "(none given)"}`);
    console.log("\n--- system prompt (first 600 chars) ---\n" + definition.prompt.slice(0, 600) + "\n...");
    console.log("\n--- tail of system prompt (knowledge section) ---\n" + definition.prompt.slice(definition.prompt.indexOf("## Knowledge folder contents (preloaded")).slice(0, 1200));
    return;
  }
  if (!opts.question) { usage(); process.exitCode = 2; return; }
  if (!process.env.ANTHROPIC_API_KEY && !/^1|true$/i.test(process.env.CLAUDE_CODE_USE_BEDROCK ?? process.env.CLAUDE_CODE_USE_VERTEX ?? process.env.CLAUDE_CODE_USE_FOUNDRY ?? "")) {
    console.error("Warning: ANTHROPIC_API_KEY is not set. The SDK will try other configured credentials and fail if there are none.");
  }

  console.error(banner + "\nThinking...\n");
  let answer = null;
  for await (const message of query({
    prompt: opts.question,
    options: {
      cwd: ROOT,                         // project root: CLAUDE.md, .claude/skills and docs/ are visible
      settingSources: ["project"],       // load project settings, CLAUDE.md, skills and agents (not user-level ones)
      agents: { [agent.id]: definition }, // programmatic definition overrides the file of the same name
      agent: agent.id,                   // run the session AS this agent (like `claude --agent`)
      allowedTools: ALLOWED_TOOLS,
      permissionMode: "dontAsk",          // deny any tool call not pre-approved above (no edits)
      maxTurns: opts.maxTurns,
      ...(opts.model ? { model: opts.model } : {}),
    },
  })) {
    if (opts.verbose && message.type === "assistant") {
      for (const block of message.message?.content ?? []) {
        if (block.type === "tool_use") console.error(`  [tool] ${block.name} ${JSON.stringify(block.input).slice(0, 120)}`);
      }
    }
    if (message.type === "result") {
      if (message.subtype === "success") {
        answer = message.result;
        console.error(`(turns: ${message.num_turns}, cost: $${(message.total_cost_usd ?? 0).toFixed(4)})\n`);
      } else {
        console.error(`Agent stopped: ${message.subtype}${message.errors?.length ? " - " + message.errors.join("; ") : ""}`);
        process.exitCode = 1;
      }
    }
  }
  if (answer !== null) console.log(answer);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error(`Error: ${err.message}`); process.exitCode = 1; });
}
