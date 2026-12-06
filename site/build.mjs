#!/usr/bin/env node
// Builds a static website from the research pack in ../docs into ./dist for Netlify.
// Published: docs/*.md + a generated "Meet the team" page from .claude/agents (summary only).
// Also: an "Ask the experts" page (ask.html) backed by Netlify Functions in netlify/functions/.
// NOT published as pages: knowledge/ folders, full agent prompts, skills, sdk/. The functions
// get those server-side via the generated netlify/lib/agents-data.mjs (never copied to dist/).
import { marked } from "marked";
import { buildAgentsData } from "./build-agents-data.mjs";
import { parse as parseYaml } from "yaml";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const DOCS = path.join(ROOT, "docs");
const AGENTS = path.join(ROOT, ".claude", "agents");
const OUT = path.join(HERE, "dist");
const REPO_URL = process.env.REPO_URL || "https://github.com/rekharganta/PaperCups21";
// Set ALLOW_INDEXING=true in Netlify to let search engines index the site.
const ALLOW_INDEXING = /^true$/i.test(process.env.ALLOW_INDEXING || "");
const SITE_TITLE = "Plastic-Free Paper Cups · West Palm Beach";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const slugOf = (file) => (file === "README.md" ? "index" : file.replace(/\.md$/, ""));
const titleOf = (md, fallback) => (md.match(/^#\s+(.+)$/m)?.[1] ?? fallback).replace(/[*`]/g, "").trim();

// ---------- collect pages ----------
const docFiles = fs.readdirSync(DOCS).filter((f) => f.endsWith(".md")).sort();
const pages = docFiles.map((f) => {
  const md = fs.readFileSync(path.join(DOCS, f), "utf8");
  return { file: f, slug: slugOf(f), title: titleOf(md, f), md };
});

// Team page from agent frontmatter + persona/mission (no full system prompts)
function agentSummaries() {
  return fs.readdirSync(AGENTS).filter((f) => f.endsWith(".md")).sort().map((f) => {
    const text = fs.readFileSync(path.join(AGENTS, f), "utf8");
    const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const fm = parseYaml(m[1]); const body = m[2];
    const pick = (re) => body.match(re)?.[1]?.trim() ?? "";
    return {
      id: fm.name, model: fm.model, color: fm.color || "gray",
      title: pick(/You are the \*\*(.+?)\*\*/),
      first: pick(/\*\*Name:\*\* (.+?)\. Introduce/),
      voice: pick(/\*\*Voice:\*\* (.+)/),
      style: pick(/\*\*Working style:\*\* (.+)/),
      mission: pick(/## Mission\n([^\n]+)/) || fm.description.replace(/^[^-]+ - /, ""),
      dept: pick(/Department: ([^.\n]+)\./) || "Coordination",
      duties: (body.match(/## Responsibilities\n([\s\S]*?)(?:\n## |$)/)?.[1] ?? "")
        .split("\n").filter((l) => /^\s*-\s+/.test(l)).map((l) => l.replace(/^\s*-\s+/, "").trim()),
    };
  });
}
// Coordination agents have no "## Responsibilities" section; describe them here.
const COORD_DUTIES = {
  orchestrator: ["Frame the question and pick the right 2 to 6 experts", "Run the experts in parallel, then a cross-review round", "Resolve conflicts and write one combined answer"],
  "meta-agent": ["Create new expert agents and skills", "Improve, merge or retire existing ones", "Audit the team for gaps and keep the wiring valid"],
};
const COORD_TITLES = { orchestrator: "Team Lead (Orchestrator)", "meta-agent": "Team Builder (Meta-Agent)" };
const agents = agentSummaries().map((a) => ({ ...a, title: COORD_TITLES[a.id] ?? a.title, duties: a.duties.length ? a.duties : COORD_DUTIES[a.id] ?? [] }));
const deptOrder = ["Coordination", "Strategy & Market", "Finance", "Regulatory & Legal", "Operations & Engineering", "Risk & People", "Go-to-Market", "Knowledge"];
let teamMd = `# Meet the Expert Team\n\nThe venture is planned with a team of ${agents.length} AI agents (Claude Code subagents). Each has a role, a chosen model ("brain"), a first name and a working style. See [Agent brains](agent-brains.html) and the [Expert roster](expert-roster.html) for details.\n`;
const teamHtmlParts = [];
for (const d of deptOrder) {
  const group = agents.filter((a) => a.dept === d).sort((a, b) => (a.id === "orchestrator" ? -1 : b.id === "orchestrator" ? 1 : 0));
  if (!group.length) continue;
  teamHtmlParts.push(`<h2>${esc(d)}</h2><div class="cards">` + group.map((a) => `
    <article class="card c-${esc(a.color)}" id="${esc(a.id)}">
      <header><span class="avatar">${esc(a.first.replace(/^Dr\.\s*/, "")[0] || "?")}</span>
        <div><h3>${esc(a.first)}</h3><p class="role">${esc(a.title)}</p></div>
        <span class="model m-${esc(a.model)}">${esc(a.model)}</span></header>
      <p>${esc(a.mission)}</p>
      ${a.duties.length ? `<p class="muted"><strong>Responsibilities:</strong></p><ul class="duties">${a.duties.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}
      <p class="muted"><strong>Voice:</strong> ${esc(a.voice)}</p>
      <p class="muted"><strong>Style:</strong> ${esc(a.style)}</p>
      <code>${esc(a.id)}</code>
    </article>`).join("") + `</div>`);
}
pages.push({ file: null, slug: "team", title: "Meet the Expert Team", md: teamMd, extraHtml: teamHtmlParts.join("\n") });

const publicTeam = buildAgentsData(ROOT, path.join(HERE, "netlify", "lib", "agents-data.mjs"));
const askHtml = `<h1>Ask the Experts</h1>
<p>Ask one expert, or the whole team: Ada (the team lead) picks 2 to 5 experts, they answer in parallel, and she combines their replies. Answers come from Claude using each expert's instructions, skills, knowledge folder and the research pack. A lighter version of <code>/ask-team</code> in Claude Code: one round plus synthesis, no file access or web search.</p>
<form id="ask-form" class="ask-form" autocomplete="off">
  <label>Team password <input id="ask-password" type="password" required autocomplete="current-password"></label>
  <label>Who should answer? <select id="ask-who"></select></label>
  <label>Your question <textarea id="ask-question" rows="4" maxlength="4000" required placeholder="e.g. What would a 10,000-cup custom order for a hotel cost us, and what should we charge?"></textarea></label>
  <div class="ask-row"><button id="ask-submit" type="submit">Ask</button><span id="ask-status" class="muted" aria-live="polite"></span></div>
</form>
<div id="ask-output" aria-live="polite"></div>
<p class="muted small">Planning material, not legal, tax or engineering advice. A single expert usually costs a few cents; a whole-team question roughly $0.20 to $0.60.</p>
<script type="application/json" id="team-data">${JSON.stringify(publicTeam).replace(/</g, "\\u003c")}</script>
<script src="marked.umd.js"></script>
<script src="ask.js"></script>`;
pages.push({ file: null, slug: "ask", title: "Ask the Experts", md: "", extraHtml: askHtml });

// ---------- link rewriting ----------
const known = new Set(docFiles);
function rewriteHref(href) {
  if (/^(https?:|mailto:|#)/.test(href)) return href;
  const [p, hash = ""] = href.split("#");
  const h = hash ? "#" + hash : "";
  const base = path.basename(p);
  if (/^[\w.-]+\.html$/.test(p)) return href; // already a site page
  if (!p.includes("/") || p.startsWith("./")) {
    if (known.has(base)) return (base === "README.md" ? "index" : base.replace(/\.md$/, "")) + ".html" + h;
  }
  // Anything outside docs/ (knowledge/, CLAUDE.md, .claude/, sdk/) → link to the GitHub repo
  const repoPath = path.posix.normalize(path.posix.join("docs", p)).replace(/^(\.\.\/)+/, "");
  return `${REPO_URL}/blob/main/${repoPath}${h}`;
}
const renderer = new marked.Renderer();
const baseLink = renderer.link.bind(renderer);
renderer.link = (tok) => { tok.href = rewriteHref(tok.href); const html = baseLink(tok); return /^https?:/.test(tok.href) ? html.replace("<a ", '<a target="_blank" rel="noopener" ') : html; };
renderer.table = ((orig) => (tok) => `<div class="table-wrap">${orig(tok)}</div>`)(renderer.table.bind(renderer));
marked.setOptions({ renderer, gfm: true });

// ---------- layout ----------
const navGroups = [
  ["Overview", ["index", "ask", "team"]],
  ["Research", pages.filter((p) => /^\d\d-/.test(p.slug)).map((p) => p.slug)],
  ["The agent team", ["expert-roster", "agent-brains", "how-to-talk-to-your-experts"]],
];
const bySlug = Object.fromEntries(pages.map((p) => [p.slug, p]));
const shortTitle = (p) => p.slug === "index" ? "Home" : p.title.replace(/^\d+\.\s*/, "").replace(/: Paper Cup Venture Agent Team$/, "").replace(/^Knowledge folder: /, "");
// Sidebar team directory: department → agent (name + role), expandable to responsibilities.
const sortedByDept = (d) => agents.filter((a) => a.dept === d).sort((a, b) => (a.id === "orchestrator" ? -1 : b.id === "orchestrator" ? 1 : 0));
const teamNav = `<p class="nav-h">Meet the team</p><div class="team-nav">` + deptOrder.map((d) => {
  const group = sortedByDept(d);
  if (!group.length) return "";
  return `<p class="nav-dept">${esc(d)}</p>` + group.map((a) => `
<details class="agent-nav c-${esc(a.color)}"><summary><span class="an-name">${esc(a.first)}</span><span class="an-role">${esc(a.title)}</span></summary>
<ul class="an-duties">${a.duties.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
<p class="an-links"><a href="team.html#${esc(a.id)}">Profile</a>${a.id === "meta-agent" ? "" : ` · <a href="ask.html?expert=${a.id === "orchestrator" ? "team" : esc(a.id)}">Ask ${esc(a.first)}</a>`}</p></details>`).join("");
}).join("") + `</div>`;

function nav(current) {
  return navGroups.map(([label, slugs], i) => `<p class="nav-h">${esc(label)}</p><ul>` +
    slugs.filter((s) => bySlug[s]).map((s) => `<li><a href="${s}.html"${s === current ? ' aria-current="page"' : ""}>${esc(shortTitle(bySlug[s]))}</a></li>`).join("") + "</ul>" + (i === 0 ? teamNav : "")).join("");
}
const css = fs.readFileSync(path.join(HERE, "style.css"), "utf8");

function layout(p, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${ALLOW_INDEXING ? "" : '<meta name="robots" content="noindex, nofollow">\n'}<title>${esc(p.title)} · ${esc(SITE_TITLE)}</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="topbar"><button class="menu" aria-label="Menu" onclick="document.body.classList.toggle('nav-open')">☰</button><a class="brand" href="index.html">☕ ${esc(SITE_TITLE)}</a></header>
<div class="shell">
<nav class="sidebar" aria-label="Pages">${nav(p.slug)}</nav>
<main id="main"><article class="prose">${body}</article>
<footer>Research pack prepared December 2026 · Planning material, not legal, tax or engineering advice · <a href="${REPO_URL}" target="_blank" rel="noopener">Source repository</a></footer></main>
</div>
</body>
</html>`;
}

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "style.css"), css);
fs.copyFileSync(path.join(HERE, "ask.js"), path.join(OUT, "ask.js"));
fs.copyFileSync(path.join(HERE, "node_modules", "marked", "lib", "marked.umd.js"), path.join(OUT, "marked.umd.js"));
for (const p of pages) {
  const html = (p.md ? marked.parse(p.md) : "") + (p.extraHtml || "");
  fs.writeFileSync(path.join(OUT, p.slug + ".html"), layout(p, html));
}
fs.writeFileSync(path.join(OUT, "404.html"), layout({ slug: "", title: "Page not found" }, `<h1>Page not found</h1><p><a href="index.html">Back to the home page</a></p>`));
fs.writeFileSync(path.join(OUT, "robots.txt"), ALLOW_INDEXING ? "User-agent: *\nAllow: /\n" : "User-agent: *\nDisallow: /\n");
console.log(`Built ${pages.length} pages into ${path.relative(ROOT, OUT)}/ (indexing ${ALLOW_INDEXING ? "allowed" : "blocked"})`);
