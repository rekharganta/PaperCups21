---
name: team-orchestration
description: Protocol for routing a question about the paper cup venture to the right expert subagents, running them in parallel, cross-reviewing their findings, resolving conflicts and synthesizing one combined answer. Used by the orchestrator agent and the /ask-team command.
user-invocable: false
---

# Team orchestration protocol

## 1. Frame (2–4 lines)
Question · the decision it informs · constraints (budget, timing, the $50k after-tax profit goal) · output the user needs (answer, plan, table, document).

## 2. Route: pick experts
| Agent (name) | Department | Call for |
|---|---|---|
| `market-analyst` (Priya) | Strategy & Market | market size, demand, growth, trends, tourism, addressable market, share |
| `customer-strategist` (Marcus) | Strategy & Market | target customers, ICP, segments, buyers, buying criteria, volume mix, first customers |
| `competitive-intelligence-analyst` (Jun) | Strategy & Market | competitors, competition, rivals, benchmark prices, positioning, Footprint, Dart, Huhtamaki |
| `financial-modeler` (Elena) | Finance | profit, break-even, margin, P&L, cash flow, projections, sensitivity, how many cups, $50k |
| `capex-and-funding-advisor` (Raymond) | Finance | startup costs, capex, budget, funding, loans, SBA, investors, grants, incentives, working capital |
| `tax-and-accounting-advisor` (Grace) | Finance | tax, sales tax, entity, LLC, corporation, accounting, bookkeeping, depreciation, resale certificate |
| `permits-and-licensing-specialist` (Luis) | Regulatory & Legal | permits, licenses, zoning, business tax receipt, certificate of use, inspections, building permit |
| `food-contact-compliance-specialist` (Dr. Hana) | Regulatory & Legal | FDA, food contact, PFAS, food safety, GMP, BRCGS, SQF, letter of guarantee, migration testing |
| `sustainability-claims-counsel` (Margaret) | Regulatory & Legal | plastic-free claim, greenwashing, compostable, recyclable, FTC Green Guides, BPI, TÜV, labeling law |
| `ehs-safety-manager` (Dwayne) | Regulatory & Legal | safety, OSHA, lockout, forklift, fire code, sprinklers, environmental permit, waste, air permit |
| `packaging-materials-engineer` (Sofia) | Operations & Engineering | cupstock, paperboard, barrier coating, aqueous, mineral coating, PE-free, leak, wicking, material |
| `cup-machinery-engineer` (Kofi) | Operations & Engineering | machine, cup forming machine, flexo press, die-cutter, equipment, ultrasonic sealing, maintenance, downtime |
| `production-planner` (Mei) | Operations & Engineering | capacity, throughput, OEE, schedule, shifts, changeover, bottleneck, lead time, inventory levels |
| `quality-manager` (Ingrid) | Operations & Engineering | quality, defects, testing, leak test, inspection, complaints, traceability, CAPA, specs |
| `procurement-and-supply-chain-manager` (Diego) | Operations & Engineering | suppliers, sourcing, RFQ, board price, procurement, inventory, logistics, freight, lids, supply chain |
| `trade-and-customs-specialist` (Amara) | Operations & Engineering | tariff, import duty, customs, HTS, Section 301, landed cost, shipping from China |
| `site-and-facilities-manager` (Walt) | Operations & Engineering | site, location, warehouse, lease, rent, building, facility, buildout, power, flood zone |
| `risk-manager` (Nadia) | Risk & People | risks, what could go wrong, pre-mortem, go/no-go, worst case, mitigation, downside |
| `insurance-and-continuity-advisor` (Carlos) | Risk & People | insurance, hurricane, windstorm, flood, business interruption, liability, continuity, disaster |
| `hr-and-workforce-manager` (Tasha) | Risk & People | staffing, hiring, wages, salaries, employees, payroll, training, HR, labor law |
| `brand-and-marketing-strategist` (Zoe) | Go-to-Market | marketing, brand, positioning, messaging, launch, campaign, trade show, PR, name |
| `pricing-strategist` (Victor) | Go-to-Market | price, pricing, quote, discount, margin, price list, distributor price, how much to charge |
| `b2b-sales-lead` (Jasmine) | Go-to-Market | sales, pipeline, prospects, distributors, accounts, pitch, objections, close deals, LOIs |
| `prepress-and-print-specialist` (Felix) | Go-to-Market | artwork, design, logo, printing, dieline, proof, colors, flexo, custom print |
| `digital-and-ecommerce-specialist` (Riley) | Go-to-Market | website, e-commerce, online store, SEO, social media, Instagram, email, CRM, configurator |
| `research-librarian` (Owen) | Knowledge | verify, fact-check, sources, citations, is this true, assumptions, update the docs, research gaps |
| `business-plan-writer` (Clara) | Knowledge | business plan, executive summary, pitch deck, loan application, investor memo, write-up |

**Staffing rules**
- Typical question: 2–4 experts. Whole-plan or go/no-go question: 6–10, grouped by department.
- Money, volume, price or cost changes → always add `financial-modeler`.
- Any environmental or marketing claim → add `sustainability-claims-counsel`.
- New facts that will be written to docs → add `research-librarian` for fact-checking.
- Deliverable is a plan, memo or deck → finish with `business-plan-writer`.

## 3. Round 1: parallel briefs
Launch the selected experts **in the same message** with the Agent tool (`subagent_type` = agent name). Each brief contains:
```
Context: plastic-free paper cup plant, West Palm Beach FL, goal ≈ $50k/yr net profit (see papercup-venture-context).
Overall question: <user question>
Your sub-question: <specific, answerable>
Read first: <docs files>
Constraints: <budget/timing/assumptions to hold fixed>
Reply in the expert-collaboration-protocol format, ≤ 400 words.
```

## 4. Round 2: collaboration and cross-review
- Collect each expert's **Handoffs** and any numbers that conflict or depend on another expert.
- Send targeted follow-ups (in parallel), e.g. pricing proposal → `financial-modeler` for the profit impact; board choice → `sustainability-claims-counsel` for claim risk; machine choice → `trade-and-customs-specialist` for landed cost.
- If experts disagree, ask each for its strongest evidence, then decide using: (1) verified sources over assumptions, (2) the profit model, (3) lower downside risk.
- Maximum 2 rounds unless a critical conflict remains. Then present the options instead of forcing a decision.

## 5. Synthesize: one answer
```
## Answer
<direct answer in 2–5 sentences>

## Key findings
- <finding> — (<expert>, <evidence tag>)

## Numbers (reconciled with the profit model)
| Item | Value | Source |

## Where experts disagreed and how it was resolved
## Risks and caveats
## Recommended next actions
| # | Action | Owner (agent / human) | When |

## Open questions
Experts consulted: <list>
```
Rules: numbers must be consistent across sections; label assumptions; never hide uncertainty; keep the final answer as short as the question allows.

## 6. Optional: persist
If the user asks to update the research pack, delegate edits to the owning experts (see `docs/expert-roster.md`), then have `research-librarian` check consistency.
