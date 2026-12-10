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
const bySlugEarly = (slug) => pages.find((p) => p.slug === slug);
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
let teamMd = `# Meet the AI Expert Team\n\nThe venture is planned with a team of ${agents.length} AI agents (Claude Code subagents). Each has a role, a chosen model ("brain"), a first name and a working style.\n\n> **These are AI assistants, not people.** Their names and titles (such as "Dr. Hana" or "Sustainability Claims Counsel") describe the role each one plays. They are not real professionals and hold no licences or credentials. Confirm legal, tax, insurance and engineering decisions with a licensed professional.\n See [Agent brains](agent-brains.html) and the [Expert roster](expert-roster.html) for details.\n`;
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
pages.push({ file: null, slug: "team", title: "Meet the AI Expert Team", md: teamMd, extraHtml: teamHtmlParts.join("\n") });

const publicTeam = buildAgentsData(ROOT, path.join(HERE, "netlify", "lib", "agents-data.mjs"));
const askHtml = `<h1>Ask the AI Experts</h1>
<p>Ask one expert, or the whole team: Ada, the team lead, picks 2 to 5 experts, they answer at the same time, and she combines their replies. Each expert answers from its role, its knowledge folder and this site's research. It can't browse the web or see new documents.</p>
<p class="ai-note"><strong>All answers are written by AI (Claude).</strong> The experts are AI assistants with role names, not real people. Titles like "Dr." or "Counsel" describe a role, not a real qualification. Use the answers for planning, and confirm legal, tax, insurance and engineering decisions with a licensed professional.</p>
<form id="ask-form" class="ask-form" autocomplete="off">
  <label>Team password <input id="ask-password" type="password" required autocomplete="current-password" aria-describedby="pw-help"></label>
  <p id="pw-help" class="ask-help">The planning team shares one password, set by the site owner. If you don't have it, ask the owner of this site. This page has no sign-up.</p>
  <label>Who should answer? <select id="ask-who"></select></label>
  <label>Your question <textarea id="ask-question" rows="4" maxlength="4000" required placeholder="e.g. What would a 10,000-cup custom order for a hotel cost us, and what should we charge?"></textarea></label>
  <div class="ask-row"><button id="ask-submit" type="submit">Ask</button><button id="ask-stop" type="button" class="stop" hidden>Stop</button><span id="ask-status" class="muted" aria-live="polite"></span></div>
</form>
<div id="ask-output" aria-live="polite"></div>
<p class="muted small">Each question is paid for from the site owner's AI account. One expert usually costs a few cents; the whole team about $0.20 to $0.60. Everyone using this page shares one daily limit; when it is reached, asking pauses for everyone until it resets at midnight UTC (7 pm US Eastern in winter, 8 pm in summer). Press <strong>Stop</strong> to cancel answers you no longer need.</p>
<script type="application/json" id="team-data">${JSON.stringify(publicTeam).replace(/</g, "\\u003c")}</script>
<script src="marked.umd.js"></script>
<script src="ask.js"></script>`;
pages.push({ file: null, slug: "ask", title: "Ask the AI Experts", md: "", extraHtml: askHtml });

// Home page: a plain-language "start here" box above the research index.
bySlugEarly("index").preHtml = `<section class="hero" aria-labelledby="hero-h">
<h1 id="hero-h">Plastic-free paper cups, made in West Palm Beach</h1>
<p>This site holds the research for a small factory that would make paper cups without a plastic lining, aiming for about <strong>$50,000 a year in profit</strong>. It covers the market, customers, competitors, costs, permits, staffing, marketing and risks.</p>
<p><strong>Where to start:</strong> read the profit model to see what it takes to break even, then read the risks. Have a question? Ask the AI experts.</p>
<div class="cta"><a class="primary" href="05-operating-costs-and-profit-model.html">See the profit model</a><a href="09-risks.html">Read the biggest risks</a><a href="ask.html">Ask the AI experts</a></div>
</section>
<h2 id="research-index">About this research</h2>`;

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
let tableNo = 0; // reset per page, so each scrollable table gets a unique label
renderer.table = ((orig) => (tok) => `<div class="table-wrap" tabindex="0" role="region" aria-label="Table ${++tableNo} (scrolls sideways)">${orig(tok)}</div>`)(renderer.table.bind(renderer));
renderer.code = ((orig) => (tok) => orig(tok).replace("<pre>", '<pre tabindex="0">'))(renderer.code.bind(renderer));
marked.setOptions({ renderer, gfm: true });

// ---------- layout ----------
const navGroups = [
  ["Start here", ["index", "ask", "team"]],
  ["Research", pages.filter((p) => /^\d\d-/.test(p.slug)).map((p) => p.slug)],
  ["The agent team", ["expert-roster", "agent-brains", "how-to-talk-to-your-experts"]],
];
const bySlug = Object.fromEntries(pages.map((p) => [p.slug, p]));
const shortTitle = (p) => p.slug === "index" ? "Home" : p.title.replace(/^\d+\.\s*/, "").replace(/: Paper Cup Venture Agent Team$/, "").replace(/^Knowledge folder: /, "");
// Sidebar team directory: department → agent (name + role), expandable to responsibilities.
const sortedByDept = (d) => agents.filter((a) => a.dept === d).sort((a, b) => (a.id === "orchestrator" ? -1 : b.id === "orchestrator" ? 1 : 0));
const teamNavBody = `<div class="team-nav">` + deptOrder.map((d) => {
  const group = sortedByDept(d);
  if (!group.length) return "";
  return `<p class="nav-dept">${esc(d)}</p>` + group.map((a) => `
<details class="agent-nav c-${esc(a.color)}"><summary><span class="an-name">${esc(a.first)}</span><span class="an-role">${esc(a.title)}</span></summary>
<ul class="an-duties">${a.duties.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
<p class="an-links"><a href="team.html#${esc(a.id)}">Profile</a>${a.id === "meta-agent" ? "" : ` · <a href="ask.html?expert=${a.id === "orchestrator" ? "team" : esc(a.id)}">Ask ${esc(a.first)}</a>`}</p></details>`).join("");
}).join("") + `</div>`;
const teamNav = (current) => `<details class="team-dir"${current === "team" ? " open" : ""}><summary class="nav-h">AI expert directory (${agents.length})</summary>${teamNavBody}</details>`;

function nav(current) {
  return navGroups.map(([label, slugs], i) => `<p class="nav-h">${esc(label)}</p><ul>` +
    slugs.filter((s) => bySlug[s]).map((s) => `<li><a href="${s}.html"${s === current ? ' aria-current="page"' : ""}>${esc(shortTitle(bySlug[s]))}</a></li>`).join("") + "</ul>").join("") + teamNav(current);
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
<header class="topbar"><button class="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="site-nav">☰</button><a class="brand" href="index.html">☕ ${esc(SITE_TITLE)}</a></header>
<div class="shell">
<nav class="sidebar" id="site-nav" aria-label="Pages">${nav(p.slug)}</nav>
<main id="main"><article class="prose">${body}</article>
<footer>Research pack prepared December 2026 · Planning material, not legal, tax or engineering advice · <a href="${REPO_URL}" target="_blank" rel="noopener">Source repository</a></footer></main>
</div>
<script>
(function () {
  var btn = document.querySelector(".menu"), nav = document.getElementById("site-nav");
  function set(open) { document.body.classList.toggle("nav-open", open); btn.setAttribute("aria-expanded", String(open)); btn.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
  btn.addEventListener("click", function () { set(!document.body.classList.contains("nav-open")); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("nav-open")) { set(false); btn.focus(); } });
  set(false);
})();
</script>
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
  tableNo = 0;
  let mdHtml = p.md ? marked.parse(p.md) : "";
  if (p.preHtml) mdHtml = mdHtml.replace(/^<h1[^>]*>[\s\S]*?<\/h1>\n?/, ""); // the hero carries the page heading
  const html = (p.preHtml || "") + mdHtml + (p.extraHtml || "");
  fs.writeFileSync(path.join(OUT, p.slug + ".html"), layout(p, html));
}
fs.writeFileSync(path.join(OUT, "404.html"), layout({ slug: "", title: "Page not found" }, `<h1>Page not found</h1><p><a href="index.html">Back to the home page</a></p>`));
fs.writeFileSync(path.join(OUT, "robots.txt"), ALLOW_INDEXING ? "User-agent: *\nAllow: /\n" : "User-agent: *\nDisallow: /\n");
console.log(`Built ${pages.length} pages into ${path.relative(ROOT, OUT)}/ (indexing ${ALLOW_INDEXING ? "allowed" : "blocked"})`);
