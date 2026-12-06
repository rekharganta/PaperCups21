# Plastic-Free Paper Cup Manufacturing Unit — West Palm Beach, FL

Research pack (prepared December 2026) on opening a **plastic-free (no PE liner) paper cup manufacturing unit** in West Palm Beach, Florida. The goal is **about $50,000 per year in net profit** at steady state.

The pack is written as **shared context for a team of expert AI agents**. Each file covers one topic, gives its key numbers, and ends with open questions for the agent that owns it.

## Index

| # | File | Topic | Suggested owner agent |
|---|------|-------|-----------------------|
| 1 | [01-market.md](01-market.md) | Market size, trends, regulatory demand drivers, local demand | market-analyst |
| 2 | [02-target-customers.md](02-target-customers.md) | Customer segments, volumes, buying criteria, first 100 accounts | customer-strategist |
| 3 | [03-competitors.md](03-competitors.md) | National majors, plastic-free specialists, importers, distributors, positioning | competitive-intelligence-analyst |
| 4 | [04-startup-costs.md](04-startup-costs.md) | Capex, equipment, buildout, working capital, funding sources | capex-and-funding-advisor |
| 5 | [05-operating-costs-and-profit-model.md](05-operating-costs-and-profit-model.md) | Unit economics, fixed costs, break-even, path to $50k profit, sensitivity | financial-modeler |
| 6 | [06-permits-and-licenses.md](06-permits-and-licenses.md) | Entity, tax, local BTR/COU, zoning, fire, environmental, FDA food-contact, green-claim law | permits-and-licensing-specialist |
| 7 | [07-staffing.md](07-staffing.md) | Org chart, roles, wages, hiring and training sources | hr-and-workforce-manager |
| 8 | [08-marketing.md](08-marketing.md) | Positioning, pricing, channels, launch plan, KPIs | brand-and-marketing-strategist |
| 9 | [09-risks.md](09-risks.md) | Risk register with likelihood, impact and mitigations | risk-manager |
| 10 | [10-sources-and-assumptions.md](10-sources-and-assumptions.md) | All sources, which numbers are verified and which are assumed, open research questions | research-librarian (all agents use it) |
| — | [how-to-talk-to-your-experts.md](how-to-talk-to-your-experts.md) | Example prompts: ask one expert or the whole team | You |
| — | [agent-brains.md](agent-brains.md) | Each agent's model, name, voice, working style and knowledge folder | You / Meta agent |
| — | [expert-roster.md](expert-roster.md) | The 29-agent expert team (in `.claude/agents/`), its skills and doc ownership | Orchestrator / Meta agent |

## The business in one paragraph

A small **converter**: it buys **PE-free barrier cupstock** (paperboard with an aqueous-dispersion or mineral barrier instead of a polyethylene film), prints it in-house with water-based flexo inks, die-cuts it, and forms **8, 12 and 16 oz hot and cold cups** on two medium-speed forming machines. It sells **stock "eco" cups** to distributors and **short-run custom-printed cups** to South Florida cafés, hotels, resorts, clubs, universities, venues and events. The edge is **local, fast and low-minimum**: 1–2 week lead times and 5,000–10,000-cup minimums, against 8–14 weeks and 50,000–100,000+ minimums for imported custom cups.

## Headline numbers (base case; details in files 04 and 05)

| Item | Base case |
|---|---|
| Startup capital (two-machine plant) | **≈ $1.0M** (a lean one-machine plant that outsources printing: ≈ $0.4–0.5M) |
| Facility | ≈ 6,000 sq ft of light-industrial or flex space, West Palm Beach submarket (≈ $16/sf NNN asking, ≈ $21/sf all-in) |
| Staff | ≈ 7 FTE on one shift |
| Average selling price | ≈ $0.085 per cup (60% stock at $0.065, 40% custom at $0.115) |
| Variable cost | ≈ $0.037 per cup |
| Contribution | ≈ $0.048 per cup |
| Annual fixed costs | ≈ $734k |
| Break-even | ≈ **15.3M cups/yr** (≈ 1.27M per month) |
| $50k after-tax profit (≈ $68k pre-tax) | ≈ **16.7M cups/yr** (≈ $1.42M revenue) |
| Capacity (2 machines, 1 shift, ~75 cups/min effective each) | ≈ 18M cups/yr; ≈ 36M on two shifts |
| Expected time to target | Year 2–3. Year 1 is expected to lose ≈ $250–300k during the ramp, which the startup budget covers. |

> **Key insight for all agents:** $50k profit is a *thin* result on ~$1.4M of revenue (≈3.5% net margin). The plan works only if the plant runs close to full on one shift and keeps the **custom-print share ≥ 40%**. A drop of half a cent in the average price adds ~2M cups to the volume needed. The biggest levers are **price mix (custom print)**, **board cost** and **volume**, not cost cutting.

## How the agent team should use this pack

1. Treat numbers marked **(assumption)** as starting hypotheses to verify with quotes. Numbers with a source link are from public data as of late 2026. See file 10.
2. Keep every edit consistent with the profit model in file 05. If you change a price, cost or volume, update file 05 and the headline table above.
3. Each topic file ends with **Open questions**. Those are the next tasks for its owner agent.

## The agent team
The expert team is built as Claude Code subagents and skills in this project. See [expert-roster.md](expert-roster.md) and `../CLAUDE.md`. Quick start: `/ask-team <question>`.
