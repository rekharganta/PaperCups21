// Browser side of "Ask the experts". Talks to the Netlify Functions under /api/.
// The password is kept in sessionStorage (this tab only) and sent as a header.
(() => {
  const $ = (s) => document.querySelector(s);
  const TEAM = JSON.parse($("#team-data").textContent);
  const byId = Object.fromEntries(TEAM.map((a) => [a.id, a]));
  const form = $("#ask-form"), out = $("#ask-output"), statusEl = $("#ask-status");
  const pw = $("#ask-password"), who = $("#ask-who"), q = $("#ask-question"), btn = $("#ask-submit");

  // ---- safe Markdown: escape raw HTML, allow only http(s)/relative links ----
  const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  marked.use({
    gfm: true,
    renderer: {
      html: (tok) => escHtml(tok.text ?? tok.raw ?? ""),
      link(tok) {
        const href = String(tok.href || "");
        const text = this.parser.parseInline(tok.tokens);
        return /^(https?:\/\/|[\w.-]+\.html)/i.test(href)
          ? `<a href="${escHtml(href)}" target="_blank" rel="noopener">${text}</a>` : text;
      },
      image: (tok) => escHtml(tok.text || ""),
    },
  });
  const md = (s) => marked.parse(s);

  // ---- expert picker ----
  const depts = [...new Set(TEAM.filter((a) => a.id !== "orchestrator").map((a) => a.dept))];
  who.innerHTML = `<option value="team">Whole team (Ada picks the experts)</option>` +
    depts.map((d) => `<optgroup label="${escHtml(d)}">` + TEAM.filter((a) => a.dept === d && a.id !== "orchestrator")
      .map((a) => `<option value="${a.id}">${escHtml(a.firstName)}: ${escHtml(a.title)}</option>`).join("") + `</optgroup>`).join("");
  const pre = new URLSearchParams(location.search).get("expert");
  if (pre && byId[pre]) who.value = pre;

  pw.value = sessionStorage.getItem("teamPassword") || "";
  const headers = () => ({ "content-type": "application/json", "x-team-password": pw.value });

  async function refreshStatus() {
    if (!pw.value) { statusEl.textContent = "Enter the team password to start."; return; }
    try {
      const r = await fetch("/api/status", { headers: headers() });
      const s = await r.json();
      if (r.status === 401) statusEl.textContent = pw.value ? "Wrong password." : "Enter the team password to start.";
      else if (!s.ready) statusEl.textContent = s.error;
      else statusEl.textContent = s.spentUsd == null ? "Ready." : `Ready. Today's spend: $${s.spentUsd.toFixed(2)} of $${s.budgetUsd.toFixed(2)} daily cap.`;
    } catch { statusEl.textContent = "The Ask service isn't reachable (it only works on the deployed Netlify site)."; }
  }
  pw.addEventListener("change", () => { sessionStorage.setItem("teamPassword", pw.value); refreshStatus(); });
  refreshStatus();

  // ---- UI helpers ----
  function card(title, sub) {
    const el = document.createElement("section");
    el.className = "answer";
    el.innerHTML = `<header><h3></h3><p class="role"></p><span class="state">thinking…</span></header><div class="prose body"></div>`;
    el.querySelector("h3").textContent = title;
    el.querySelector(".role").textContent = sub || "";
    out.appendChild(el);
    return el;
  }
  const setState = (el, s, cls) => { const st = el.querySelector(".state"); st.textContent = s; st.className = "state " + (cls || ""); };

  async function errorOf(r) {
    try { return (await r.json()).error || `Error ${r.status}`; } catch { return `Error ${r.status}`; }
  }

  // Stream an NDJSON answer into a card; returns the full text.
  async function streamInto(el, url, payload) {
    const r = await fetch(url, { method: "POST", headers: headers(), body: JSON.stringify(payload) });
    if (!r.ok) { const e = await errorOf(r); setState(el, e, "err"); throw new Error(e); }
    const reader = r.body.getReader(), dec = new TextDecoder();
    let buf = "", text = "", usd = 0, failed = null;
    const bodyEl = el.querySelector(".body");
    setState(el, "writing…");
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line) continue;
        const ev = JSON.parse(line);
        if (ev.type === "text") { text += ev.text; bodyEl.innerHTML = md(text); }
        else if (ev.type === "done") usd = ev.usd;
        else if (ev.type === "error") failed = ev.error;
      }
    }
    if (failed) { setState(el, failed, "err"); if (!text) throw new Error(failed); }
    else setState(el, `done · ~$${usd.toFixed(3)}`, "ok");
    return text;
  }

  async function askOne(agentId, question) {
    const a = byId[agentId];
    const el = card(a.firstName, a.title);
    await streamInto(el, "/api/ask", { agent: agentId, question });
  }

  async function askTeam(question) {
    const lead = card("Ada", "Team Lead: choosing the experts");
    const r = await fetch("/api/team-plan", { method: "POST", headers: headers(), body: JSON.stringify({ question }) });
    if (!r.ok) { const e = await errorOf(r); setState(lead, e, "err"); return; }
    const plan = await r.json();
    lead.querySelector(".body").innerHTML = md(`**Framing:** ${plan.framing}\n\n` +
      plan.experts.map((e) => `- **${e.firstName}** (${e.title}): ${e.focus}`).join("\n"));
    setState(lead, "plan ready", "ok");

    const results = await Promise.allSettled(plan.experts.map((e) =>
      streamInto(card(e.firstName, e.title), "/api/ask", { agent: e.agent, question, context: e.focus })
        .then((text) => ({ agent: e.agent, text }))));
    const answers = results.filter((x) => x.status === "fulfilled" && x.value.text).map((x) => x.value);
    if (!answers.length) return;

    const synth = card("Ada · Combined answer", "Team Lead");
    synth.classList.add("final");
    synth.scrollIntoView({ behavior: "smooth", block: "start" });
    await streamInto(synth, "/api/team-synthesize", { question, framing: plan.framing, answers });
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const question = q.value.trim();
    if (!question) return;
    sessionStorage.setItem("teamPassword", pw.value);
    btn.disabled = true; out.innerHTML = "";
    try {
      if (who.value === "team") await askTeam(question);
      else await askOne(who.value, question);
    } catch { /* shown in the card */ }
    finally { btn.disabled = false; refreshStatus(); }
  });
})();
