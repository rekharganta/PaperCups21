// Browser side of "Ask the AI Experts". Talks to the Netlify Functions under /api/.
// The password is kept in sessionStorage (this tab only) and sent as a header.
(() => {
  const $ = (s) => document.querySelector(s);
  const TEAM = JSON.parse($("#team-data").textContent);
  const byId = Object.fromEntries(TEAM.map((a) => [a.id, a]));
  const form = $("#ask-form"), out = $("#ask-output"), statusEl = $("#ask-status");
  const pw = $("#ask-password"), who = $("#ask-who"), q = $("#ask-question");
  const btn = $("#ask-submit"), stopBtn = $("#ask-stop");

  const IDLE_MS = 45_000;    // no data at all (the server pings every 10 s) → treat the connection as lost
  const CARD_MS = 240_000;   // hard limit for one answer

  // ---- safe Markdown: escape raw HTML, allow only http(s)/site links, keyboard-scrollable tables ----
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
  let tableNo = 0; // unique labels for scrollable tables across all answers on the page
  const md = (s) => marked.parse(s)
    .replace(/<table>/g, () => `<div class="table-wrap" tabindex="0" role="region" aria-label="Answer table ${++tableNo} (scrolls sideways)"><table>`)
    .replace(/<\/table>/g, "</table></div>")
    .replace(/<pre>/g, '<pre tabindex="0">');

  // ---- expert picker ----
  const depts = [...new Set(TEAM.filter((a) => a.id !== "orchestrator").map((a) => a.dept))];
  who.innerHTML = `<option value="team">Whole team (Ada picks the experts)</option>` +
    depts.map((d) => `<optgroup label="${escHtml(d)}">` + TEAM.filter((a) => a.dept === d && a.id !== "orchestrator")
      .map((a) => `<option value="${a.id}">${escHtml(a.firstName)}: ${escHtml(a.title)}</option>`).join("") + `</optgroup>`).join("");
  const pre = new URLSearchParams(location.search).get("expert");
  if (pre && (byId[pre] || pre === "team")) who.value = pre;

  pw.value = sessionStorage.getItem("teamPassword") || "";
  const headers = () => ({ "content-type": "application/json", "x-team-password": pw.value });
  const money = (n) => `$${Number(n).toFixed(2)}`;

  async function refreshStatus() {
    if (!pw.value) { statusEl.textContent = "Enter the team password to start."; return; }
    try {
      const r = await fetch("/api/status", { headers: headers() });
      const s = await r.json();
      if (r.status === 401) statusEl.textContent = "That password isn't right. Check it with the site owner.";
      else if (!s.ready) statusEl.textContent = s.error;
      else if (s.spentUsd == null) statusEl.textContent = "Ready.";
      else if (s.spentUsd >= s.budgetUsd) statusEl.textContent = `Paused: the shared daily limit of ${money(s.budgetUsd)} is used up. It resets at midnight UTC.`;
      else statusEl.textContent = `Ready. ${money(s.spentUsd)} of the ${money(s.budgetUsd)} shared daily limit used so far today.`;
    } catch { statusEl.textContent = "The Ask service isn't reachable. It only works on the published Netlify site."; }
  }
  pw.addEventListener("change", () => { sessionStorage.setItem("teamPassword", pw.value); refreshStatus(); });
  refreshStatus();

  // ---- run state: one AbortController per question, so Stop cancels every paid request ----
  let run = null;
  function setBusy(busy) {
    btn.disabled = busy;
    stopBtn.hidden = !busy;
    if (!busy) run = null;
  }
  stopBtn.addEventListener("click", () => {
    if (!run) return;
    run.stopped = true;
    run.ctrl.abort();
    statusEl.textContent = "Stopped. Answers already written stay on the page.";
  });

  // ---- UI helpers ----
  function card(title, sub) {
    const el = document.createElement("section");
    el.className = "answer";
    el.innerHTML = `<header><h3></h3><span class="ai-badge" title="Written by AI">AI</span><p class="role"></p><span class="state" role="status">thinking…</span></header><div class="prose body"></div><div class="actions" hidden></div>`;
    el.querySelector("h3").textContent = title;
    el.querySelector(".role").textContent = sub || "";
    out.appendChild(el);
    return el;
  }
  const setState = (el, s, cls) => { const st = el.querySelector(".state"); st.textContent = s; st.className = "state " + (cls || ""); };
  function offerRetry(el, again) {
    const box = el.querySelector(".actions");
    box.innerHTML = "";
    const b = document.createElement("button");
    b.type = "button"; b.textContent = "Try again";
    b.addEventListener("click", async () => {
      if (run) return; // wait for the current question to finish or be stopped
      box.hidden = true;
      el.querySelector(".body").innerHTML = "";
      startRun();
      try { await again(); } catch { /* shown in the card */ } finally { setBusy(false); refreshStatus(); }
    });
    box.appendChild(b);
    box.hidden = false;
  }

  async function errorOf(r) {
    try { return (await r.json()).error || `Error ${r.status}`; } catch { return `Error ${r.status}`; }
  }
  const failText = (e) => run?.stopped ? "Stopped." : (e?.message || "Something went wrong.");

  // Stream an NDJSON answer into a card; returns the full text, or throws with a readable message.
  async function streamInto(el, url, payload) {
    const ctrl = new AbortController();
    const onStop = () => ctrl.abort();
    run.ctrl.signal.addEventListener("abort", onStop);
    let why = "";
    let idle = setTimeout(() => { why = "No reply for 45 seconds, so the connection was closed."; ctrl.abort(); }, IDLE_MS);
    const hard = setTimeout(() => { why = "The answer took longer than 4 minutes, so it was stopped."; ctrl.abort(); }, CARD_MS);
    const touch = () => { clearTimeout(idle); idle = setTimeout(() => { why = "No reply for 45 seconds, so the connection was closed."; ctrl.abort(); }, IDLE_MS); };
    const bodyEl = el.querySelector(".body");
    let text = "", usd = 0, done = false, failed = null;
    try {
      const r = await fetch(url, { method: "POST", headers: headers(), body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error(await errorOf(r));
      const reader = r.body.getReader(), dec = new TextDecoder();
      let buf = "";
      setState(el, "writing…");
      for (;;) {
        const { value, done: end } = await reader.read();
        if (end) break;
        touch();
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
          if (!line) continue;
          const ev = JSON.parse(line);
          if (ev.type === "text") { text += ev.text; bodyEl.innerHTML = md(text); }
          else if (ev.type === "done") { usd = ev.usd; done = true; }
          else if (ev.type === "error") failed = ev.error;
        }
      }
      if (failed) throw new Error(failed);
      if (!done) throw new Error("The connection dropped before the answer finished.");
      setState(el, `done · about $${usd.toFixed(3)}`, "ok");
      return text;
    } catch (e) {
      const msg = run?.stopped ? "Stopped." : why || (e.name === "AbortError" ? "Stopped." : e.message);
      setState(el, text ? `${msg} The partial answer is shown.` : msg, "err");
      throw new Error(msg);
    } finally {
      clearTimeout(idle); clearTimeout(hard);
      run?.ctrl.signal.removeEventListener("abort", onStop);
    }
  }

  async function askOne(agentId, question, el) {
    const a = byId[agentId];
    el = el || card(a.firstName, `${a.title} · AI assistant`);
    try { await streamInto(el, "/api/ask", { agent: agentId, question }); }
    catch { if (!run?.stopped) offerRetry(el, () => askOne(agentId, question, el)); }
  }

  async function synthesize(question, plan, answers, el) {
    el = el || card("Ada · Combined answer", "Team lead · AI assistant");
    el.classList.add("final");
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    try { await streamInto(el, "/api/team-synthesize", { question, framing: plan.framing, answers }); }
    catch { if (!run?.stopped) offerRetry(el, () => synthesize(question, plan, answers, el)); }
  }

  async function askTeam(question, lead) {
    lead = lead || card("Ada", "Team lead · AI assistant · choosing the experts");
    setState(lead, "thinking…");
    let plan;
    try {
      const r = await fetch("/api/team-plan", { method: "POST", headers: headers(), body: JSON.stringify({ question }), signal: run.ctrl.signal });
      if (!r.ok) throw new Error(await errorOf(r));
      plan = await r.json();
    } catch (e) {
      setState(lead, run?.stopped || e.name === "AbortError" ? "Stopped." : e.message, "err");
      if (!run?.stopped) offerRetry(lead, () => askTeam(question, lead));
      return;
    }
    lead.querySelector(".body").innerHTML = md(`**What needs deciding:** ${plan.framing}\n\n` +
      plan.experts.map((e) => `- **${e.firstName}** (${e.title}): ${e.focus}`).join("\n"));
    setState(lead, "plan ready", "ok");

    const answers = {};
    const one = async (e, el) => {
      el = el || card(e.firstName, `${e.title} · AI assistant`);
      try { answers[e.agent] = { agent: e.agent, text: await streamInto(el, "/api/ask", { agent: e.agent, question, context: e.focus }) }; }
      catch { if (!run?.stopped) offerRetry(el, () => one(e, el)); }
    };
    await Promise.all(plan.experts.map((e) => one(e)));
    if (run?.stopped) return;
    const got = Object.values(answers);
    if (!got.length) { statusEl.textContent = "No expert answered. Try again in a minute."; return; }
    await synthesize(question, plan, got);
  }

  function startRun() { run = { ctrl: new AbortController(), stopped: false }; setBusy(true); }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const question = q.value.trim();
    if (!question || run) return;
    sessionStorage.setItem("teamPassword", pw.value);
    out.innerHTML = "";
    startRun();
    try {
      if (who.value === "team") await askTeam(question);
      else await askOne(who.value, question);
    } finally { setBusy(false); refreshStatus(); }
  });
})();
