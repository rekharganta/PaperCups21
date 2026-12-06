# PaperCups21: Plastic-Free Paper Cup Venture and Its Expert Agent Team

This project plans a **plastic-free (PE-free) paper cup manufacturing unit in West Palm Beach, Florida**, targeting about **$50,000/yr net profit**. It contains:

1. **A research pack** in `docs/`: market, customers, competitors, startup and operating costs (profit model), permits, staffing, marketing, risks, and sources. Start at `docs/README.md`.
2. **A team of 29 Claude Code agents** in `.claude/agents/`: 27 domain experts, an **orchestrator** and a **meta-agent**.
3. **34 skills** in `.claude/skills/` that give the agents shared context, methods, templates and a profit-model script.

Example prompts are in **`docs/how-to-talk-to-your-experts.md`**. The full roster (who does what, which docs each owns, which skills each uses) is in **`docs/expert-roster.md`**.

## How to use the team

| You want to… | Do this |
|---|---|
| Ask anything that spans several areas | `/ask-team <question>`. The current session orchestrates: picks experts, runs them in parallel, cross-reviews and returns one combined answer. |
| Run a whole session led by the orchestrator | `claude --agent orchestrator`, then just ask questions |
| Ask one specific expert | `@agent-pricing-strategist what should a 10k-cup custom order cost?`, or say "use the permits-and-licensing-specialist to…" |
| Quick profit scenario | `/unit-economics-model --custom-share 0.6`, or run `python3 .claude/skills/unit-economics-model/scripts/profit_model.py --help` |
| Add or improve an agent or skill, or audit the team | `/evolve-team <request>` (runs the meta-agent), or "use the meta-agent to…" |
| Ask Walt (or any expert) from a Node.js script via the Claude Agent SDK | `cd sdk && npm install && node ask.mjs "<question>"`. See `sdk/README.md` |
| Publish the research as a website | Netlify builds `site/` from `docs/` using `netlify.toml`. See `site/README.md` |
| Let people ask the team from a browser | The site's **Ask the Experts** page (`site/ask.js` + `site/netlify/functions/`). Set `ANTHROPIC_API_KEY` and `TEAM_PASSWORD` (optional `DAILY_BUDGET_USD`) in Netlify. See `site/README.md` |
| Check the team is wired correctly | `python3 .claude/skills/agent-and-skill-authoring/scripts/validate_team.py` |

Claude also delegates on its own: each agent's `description` says "Use proactively for questions about …", so domain questions go to the matching expert.

**Why both `/ask-team` and the orchestrator agent?** Subagents launched in the background may not get the Agent tool, so an orchestrator *subagent* can't always launch experts. `/ask-team` and `claude --agent orchestrator` run the orchestration in the main thread, which always can. If the orchestrator subagent lacks the Agent tool, it falls back to applying the experts' lenses itself and says so.

## The team at a glance
Each agent has a first name (shown in parentheses). Use the ID in commands, e.g. `@agent-pricing-strategist` talks to Victor.

| Department | Agents |
|---|---|
| Coordination | `orchestrator` (Ada), `meta-agent` (Theo) |
| Strategy & Market | `market-analyst` (Priya), `customer-strategist` (Marcus), `competitive-intelligence-analyst` (Jun) |
| Finance | `financial-modeler` (Elena), `capex-and-funding-advisor` (Raymond), `tax-and-accounting-advisor` (Grace) |
| Regulatory & Legal | `permits-and-licensing-specialist` (Luis), `food-contact-compliance-specialist` (Dr. Hana), `sustainability-claims-counsel` (Margaret), `ehs-safety-manager` (Dwayne) |
| Operations & Engineering | `packaging-materials-engineer` (Sofia), `cup-machinery-engineer` (Kofi), `production-planner` (Mei), `quality-manager` (Ingrid), `procurement-and-supply-chain-manager` (Diego), `trade-and-customs-specialist` (Amara), `site-and-facilities-manager` (Walt) |
| Risk & People | `risk-manager` (Nadia), `insurance-and-continuity-advisor` (Carlos), `hr-and-workforce-manager` (Tasha) |
| Go-to-Market | `brand-and-marketing-strategist` (Zoe), `pricing-strategist` (Victor), `b2b-sales-lead` (Jasmine), `prepress-and-print-specialist` (Felix), `digital-and-ecommerce-specialist` (Riley) |
| Knowledge | `research-librarian` (Owen), `business-plan-writer` (Clara) |

## Brains, personalities and knowledge folders
- **Brains:** each agent's `model:` is set on purpose: **opus** for deep strategy, legal and finance judgment (10 agents), **sonnet** for most specialist work (17), **haiku** for fast lookups (2). See `docs/agent-brains.md`.
- **Personalities:** every agent has a first name, a voice and a working style (e.g. Ada the orchestrator, Elena the financial modeler, Margaret the claims counsel). The full cast is in `docs/agent-brains.md`.
- **Knowledge folders:** `knowledge/<agent-name>/` holds that expert's private evidence: quotes, letters, test reports, decisions. Each agent reads its whole folder **before every answer**, and newer material there overrides `docs/`. Each folder's README lists what belongs there. Never put secrets or personal data in them.

## How the agents collaborate
- **Shared baseline:** every agent preloads `papercup-venture-context` (headline numbers, gates, document map). Experts also preload `expert-collaboration-protocol` (reply format, evidence tags, handoffs) and `research-and-citation`.
- **Orchestration** (`team-orchestration` skill): frame → route to 2–6 experts → parallel round 1 → cross-review round 2 (conflicts and handoffs) → one synthesized answer listing the experts consulted.
- **Numbers stay consistent:** `docs/05-operating-costs-and-profit-model.md` is canonical. Any change to price, cost, volume, capex or headcount is checked with the profit-model script. `financial-modeler` is pulled in whenever money moves.
- **Claims are checked:** any environmental claim goes through `sustainability-claims-counsel` (the "plastic-free" wording is a known legal risk).
- **Docs ownership:** each `docs/` file has one owning expert (see the roster). Edits follow the `docs-maintenance` skill. `research-librarian` fact-checks and keeps `docs/10` and `docs/README.md` in sync.
- **Least privilege:** only the orchestrator has the Agent tool. Experts research and draft; they don't contact third parties, place orders or publish.

## Conventions for anyone editing this project
- Everything lives inside this repo: agents in `.claude/agents/`, skills in `.claude/skills/<name>/SKILL.md`. Nothing goes in user-level `~/.claude/`.
- New or changed agents and skills must be wired into `docs/expert-roster.md`, the orchestrator's `tools: Agent(...)` list, and the routing table in `.claude/skills/team-orchestration/SKILL.md`. Then run the validator. The meta-agent does all of this for you.
- Keep the team between 10 and 50 agents. Keep each SKILL.md under 500 lines.
- Label numbers as verified, from the docs, or assumptions. Never invent laws, prices or company facts.
- The research reflects public information as of December 2026. Confirm legal, tax, insurance and engineering decisions with licensed professionals.
