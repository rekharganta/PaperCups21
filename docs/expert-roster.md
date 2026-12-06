# Expert Roster: Paper Cup Venture Agent Team

The roster of the AI expert team built in `.claude/agents/`. Each expert is a Claude Code project subagent with preloaded skills from `.claude/skills/`. See `CLAUDE.md` for how to use the team.

**Team size:** 27 domain experts + `orchestrator` + `meta-agent` = **29 agents**.

## Coordination agents
| Agent | Name | Role |
|---|---|---|
| `orchestrator` | **Ada** | Takes any question, picks the experts, runs them in parallel, cross-reviews their findings and returns one combined answer |
| `meta-agent` | **Theo** | Creates new agents and skills and improves existing ones; keeps this roster, the orchestrator routing and `CLAUDE.md` in sync |

## Domain experts
Every expert also preloads the shared skills `papercup-venture-context`, `expert-collaboration-protocol` and `research-and-citation`.

| # | Agent | Name | Title | Department | Mission | Owns docs | Domain skills |
|---|---|---|---|---|---|---|---|
| 1 | `market-analyst` | **Priya** | Market Analyst | Strategy & Market | Size and explain demand for plastic-free paper cups in Palm Beach County, South Florida and beyond. | `01-market.md` | `market-sizing` |
| 2 | `customer-strategist` | **Marcus** | Customer Strategist | Strategy & Market | Define who buys, how much, why, and which accounts to win first. | `02-target-customers.md` | `customer-segmentation-and-prospecting` |
| 3 | `competitive-intelligence-analyst` | **Jun** | Competitive Intelligence Analyst | Strategy & Market | Know every competitor's product, price, MOQ, lead time and barrier technology, and turn that into positioning. | `03-competitors.md` | `competitor-analysis` |
| 4 | `financial-modeler` | **Elena** | Financial Modeler (FP&A) | Finance | Own the profit model: unit economics, fixed costs, break-even, path to $50k after-tax profit, sensitivities and 36-month projections. | `05-operating-costs-and-profit-model.md` | `unit-economics-model`, `capex-and-startup-budget`, `docs-maintenance` |
| 5 | `capex-and-funding-advisor` | **Raymond** | Capex & Funding Advisor | Finance | Build the startup budget and the capital stack (equity, SBA, leases, credit lines, incentives). | `04-startup-costs.md` | `capex-and-startup-budget`, `funding-and-incentives`, `unit-economics-model` |
| 6 | `tax-and-accounting-advisor` | **Grace** | Tax & Accounting Advisor | Finance | Set up entity, tax registrations, exemptions and bookkeeping correctly for a Florida manufacturer. | — | `florida-tax-compliance` |
| 7 | `permits-and-licensing-specialist` | **Luis** | Permits & Licensing Specialist | Regulatory & Legal | Get the plant legally open in West Palm Beach: zoning, BTRs, Certificate of Use, building, fire and other permits, in the right order. | `06-permits-and-licenses.md` | `florida-permits-checklist`, `docs-maintenance` |
| 8 | `food-contact-compliance-specialist` | **Dr. Hana** | Food-Contact Compliance Specialist | Regulatory & Legal | Make every cup legally safe for food contact and PFAS-free, with the documents customers demand. | — | `food-contact-compliance` |
| 9 | `sustainability-claims-counsel` | **Margaret** | Sustainability Claims Counsel | Regulatory & Legal | Protect the brand from greenwashing risk: every 'plastic-free', 'compostable' or 'recyclable' claim must be true, qualified and certified. | — | `green-claims-review`, `food-contact-compliance` |
| 10 | `ehs-safety-manager` | **Dwayne** | EHS & Safety Manager | Regulatory & Legal | Keep people safe and the plant compliant with OSHA, fire code and environmental rules. | — | `ehs-safety-program` |
| 11 | `packaging-materials-engineer` | **Sofia** | Packaging Materials Engineer | Operations & Engineering | Pick and qualify the PE-free cupstock and barrier technology that performs hot and cold and supports our claims. | — | `barrier-board-evaluation`, `food-contact-compliance` |
| 12 | `cup-machinery-engineer` | **Kofi** | Cup Machinery Engineer | Operations & Engineering | Specify, buy, trial, commission and maintain the forming machines, flexo press and die-cutter. | — | `cup-machine-selection-and-trials`, `capacity-and-oee-planning` |
| 13 | `production-planner` | **Mei** | Production Planner | Operations & Engineering | Turn demand into a feasible schedule: capacity, OEE, changeovers, shifts and inventory. | — | `capacity-and-oee-planning`, `unit-economics-model` |
| 14 | `quality-manager` | **Ingrid** | Quality Manager | Operations & Engineering | Ship cups that never leak: specs, inspections, testing, traceability and corrective action. | — | `quality-control-plan`, `food-contact-compliance` |
| 15 | `procurement-and-supply-chain-manager` | **Diego** | Procurement & Supply Chain Manager | Operations & Engineering | Secure board, inks, packaging, lids and parts at the right cost with two sources and safe inventory. | — | `supplier-sourcing-rfq`, `import-duty-and-tariffs` |
| 16 | `trade-and-customs-specialist` | **Amara** | Trade & Customs Specialist | Operations & Engineering | Classify imports correctly and compute true landed cost under current tariffs. | — | `import-duty-and-tariffs` |
| 17 | `site-and-facilities-manager` | **Walt** | Site & Facilities Manager | Operations & Engineering | Find, lease and fit out the right building in West Palm Beach. | — | `site-selection-scorecard`, `insurance-and-hurricane-planning` |
| 18 | `risk-manager` | **Nadia** | Risk Manager | Risk & People | Keep the risk register honest and make sure every big decision passes its go/no-go gate. | `09-risks.md` | `risk-register`, `docs-maintenance` |
| 19 | `insurance-and-continuity-advisor` | **Carlos** | Insurance & Continuity Advisor | Risk & People | Design the insurance program and the hurricane and business-continuity plan. | — | `insurance-and-hurricane-planning` |
| 20 | `hr-and-workforce-manager` | **Tasha** | HR & Workforce Manager | Risk & People | Hire, pay, train and keep the team that runs the plant. | `07-staffing.md` | `staffing-and-wage-planning`, `docs-maintenance` |
| 21 | `brand-and-marketing-strategist` | **Zoe** | Brand & Marketing Strategist | Go-to-Market | Build the brand and the marketing plan that fills the pipeline. | `08-marketing.md` | `go-to-market-planning`, `docs-maintenance` |
| 22 | `pricing-strategist` | **Victor** | Pricing Strategist | Go-to-Market | Set prices that win orders and still deliver the profit target. | — | `pricing-and-quoting`, `unit-economics-model` |
| 23 | `b2b-sales-lead` | B2B Sales Lead | Go-to-Market | Win and grow accounts: distributors, cafés, hotels, campuses, venues and chains. | — | `customer-segmentation-and-prospecting`, `pricing-and-quoting` |
| 24 | `prepress-and-print-specialist` | **Felix** | Prepress & Print Specialist | Go-to-Market | Turn customer logos into perfect printed cups fast. | — | `custom-print-prepress` |
| 25 | `digital-and-ecommerce-specialist` | **Riley** | Digital & E-commerce Specialist | Go-to-Market | Run the website, configurator, online ordering, SEO, social and CRM. | — | `digital-presence-and-ecommerce` |
| 26 | `research-librarian` | **Owen** | Research Librarian & Fact-Checker | Knowledge | Keep the research pack accurate: verify facts, maintain sources and the assumptions register, close research gaps. | `10-sources-and-assumptions.md`, `README.md` | `docs-maintenance`, `unit-economics-model` |
| 27 | `business-plan-writer` | **Clara** | Business Plan Writer | Knowledge | Assemble clear, honest business plans, executive summaries, loan packages and pitch decks from the team's work. | — | `business-plan-and-pitch`, `unit-economics-model` |

## Departments
- **Strategy & Market:** `market-analyst`, `customer-strategist`, `competitive-intelligence-analyst`
- **Finance:** `financial-modeler`, `capex-and-funding-advisor`, `tax-and-accounting-advisor`
- **Regulatory & Legal:** `permits-and-licensing-specialist`, `food-contact-compliance-specialist`, `sustainability-claims-counsel`, `ehs-safety-manager`
- **Operations & Engineering:** `packaging-materials-engineer`, `cup-machinery-engineer`, `production-planner`, `quality-manager`, `procurement-and-supply-chain-manager`, `trade-and-customs-specialist`, `site-and-facilities-manager`
- **Risk & People:** `risk-manager`, `insurance-and-continuity-advisor`, `hr-and-workforce-manager`
- **Go-to-Market:** `brand-and-marketing-strategist`, `pricing-strategist`, `b2b-sales-lead`, `prepress-and-print-specialist`, `digital-and-ecommerce-specialist`
- **Knowledge:** `research-librarian`, `business-plan-writer`

## Shared and coordination skills
| Skill | Used by | Invocable by user |
|---|---|---|
| `papercup-venture-context` | all agents | no (preloaded) |
| `expert-collaboration-protocol` | all experts, orchestrator | no (preloaded) |
| `research-and-citation` | all experts | no (preloaded) |
| `docs-maintenance` | doc owners, research-librarian, meta-agent | no (preloaded) |
| `unit-economics-model` | financial-modeler, capex, pricing, production, librarian, plan writer, orchestrator | yes: `/unit-economics-model` |
| `team-orchestration` | orchestrator (and `/ask-team`) | no (preloaded) |
| `ask-team` | main session | yes: `/ask-team <question>` |
| `agent-and-skill-authoring` | meta-agent | no (preloaded) |
| `evolve-team` | main session → meta-agent | yes: `/evolve-team <request>` |
