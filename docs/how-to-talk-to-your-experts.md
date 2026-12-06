# How to Talk to Your Experts

There are three ways to reach the 29-agent team in `.claude/agents/`:

1. **Ask the whole team:** the orchestrator picks the experts, has them work together and returns one answer.
2. **Ask one specific expert.**
3. **Change the team itself** with the meta-agent.

Run all commands from the project folder (`PaperCups21`), where Claude Code finds the agents and skills. The full list of agent names is in [expert-roster.md](expert-roster.md).

---

## 1. Ask the whole team (orchestrated answer)

**Option A: the `/ask-team` command (recommended).** Type it in any Claude Code session:

```text
/ask-team Should we launch with one forming machine or two?
```

Your session becomes the orchestrator. It frames the question, picks the experts, runs them in parallel, holds a cross-review round for conflicts, and returns one combined answer that lists the experts consulted.

**Option B: an orchestrator-led session.** Start Claude Code with the orchestrator as the main agent, then ask questions normally:

```bash
claude --agent orchestrator
```

**Option C: one-shot from the terminal (non-interactive):**

```bash
claude -p "/ask-team What are our top three risks before signing a lease?"
```

> Prefer A or B over "use the orchestrator subagent to…". A background subagent may not have the Agent tool it needs to launch the other experts. `/ask-team` and `--agent orchestrator` run the orchestration in the main thread, which always can.

---

## 2. Example prompts that bring several experts together

Paste any of these after `/ask-team` (or ask them in a `claude --agent orchestrator` session). The experts listed are the ones the orchestrator should pull in. It decides the final line-up.

### Example 1: Pricing vs. profit
```text
/ask-team A regional coffee chain with 12 locations wants 1.5M custom-printed 12 oz cups a year and is asking for $0.085 per cup. Should we accept, counter, or walk away? Show the profit impact and what we'd need to make it work.
```
**Likely experts:** `pricing-strategist`, `financial-modeler`, `production-planner`, `b2b-sales-lead`, `procurement-and-supply-chain-manager`, `risk-manager` (customer concentration)
**You get:** a recommended counter-offer, the profit-model run, capacity impact, contract terms (board escalator, MOQ) and risks.

### Example 2: Machine purchase decision
```text
/ask-team We have two quotes: a Chinese forming machine at $38k FOB and a European one at $310k. Which should we buy for PE-free board, what will each really cost landed in West Palm Beach, and how does each choice affect break-even and the launch timeline?
```
**Likely experts:** `cup-machinery-engineer`, `packaging-materials-engineer`, `trade-and-customs-specialist`, `capex-and-funding-advisor`, `financial-modeler`, `risk-manager`
**You get:** a landed-cost comparison (duties included), trial requirements, the effect on financing and break-even, and a recommendation tied to go/no-go gate 2.

### Example 3: Can we say "plastic-free"?
```text
/ask-team Our board supplier's barrier is an aqueous acrylic dispersion. Can we print "100% plastic-free" on our cups and website? If not, what exactly can we say, what certifications do we need, and how does that change our marketing and pricing?
```
**Likely experts:** `sustainability-claims-counsel`, `packaging-materials-engineer`, `food-contact-compliance-specialist`, `brand-and-marketing-strategist`, `pricing-strategist`
**You get:** approved and forbidden claim wording, a certification path (BPI/TÜV, repulpability, PFAS testing), revised messaging and any price-premium impact.

### Example 4: 90-day launch plan
```text
/ask-team Build our 90-day pre-launch plan: which site to pick, which permits to get and in what order, who to hire first, and which customers to sign before we commit to the lease. Put it in one dated checklist with owners.
```
**Likely experts:** `site-and-facilities-manager`, `permits-and-licensing-specialist`, `ehs-safety-manager`, `hr-and-workforce-manager`, `customer-strategist`, `b2b-sales-lead`, `risk-manager`, `business-plan-writer`
**You get:** a week-by-week checklist with owners and dependencies, linked to go/no-go gate 1 (≥ 5M cups/yr of LOIs plus a zoning-confirmed site).

**Tips for good team prompts**
- State the **decision** you need to make, not just the topic ("should we…", "which of…").
- Give the **numbers you already have** (quotes, volumes, prices).
- Say what **format** you want back (checklist, table, one-page memo).
- Add "update the docs with the results" if the owning experts should write the findings into `docs/`.

---

## 3. Ask one specific expert

**Option A: @-mention the agent.** Type `@` and pick it from the list, or write it out:

```text
@agent-pricing-strategist Victor, what should we charge for a 10,000-cup, 2-color custom order of 16 oz hot cups?
```

**Option B: name the agent in plain language:**

```text
Use the permits-and-licensing-specialist to list every permit we need before opening, in order, with fees.
```

**Option C: run a whole session as that expert:**

```bash
claude --agent financial-modeler
```

**Option D: one-shot from the terminal:**

```bash
claude -p "If board cost rises 20%, how many cups do we need for \$50k after-tax profit?" --agent financial-modeler
```

**Or just ask.** Each agent's description says "Use proactively for questions about…", so Claude often routes a focused question to the right expert on its own:

```text
What zoning district do we need in West Palm Beach for light manufacturing?
```

### Who to ask for what (quick guide)
| Question about… | Ask |
|---|---|
| Profit, break-even, "how many cups?" | `financial-modeler` (Elena) |
| Prices and quotes | `pricing-strategist` (Victor) |
| Startup budget, loans, grants | `capex-and-funding-advisor` (Raymond) |
| Permits, zoning, licenses | `permits-and-licensing-specialist` (Luis) |
| "Plastic-free" or "compostable" wording | `sustainability-claims-counsel` (Margaret) |
| FDA / PFAS / food safety | `food-contact-compliance-specialist` (Dr. Hana) |
| Board and coating choice | `packaging-materials-engineer` (Sofia) |
| Machines and trials | `cup-machinery-engineer` (Kofi) |
| Tariffs and landed cost | `trade-and-customs-specialist` (Amara) |
| Buildings and leases | `site-and-facilities-manager` (Walt) |
| Hiring and wages | `hr-and-workforce-manager` (Tasha) |
| Customers and sales pipeline | `customer-strategist` (Marcus), `b2b-sales-lead` (Jasmine) |
| Marketing and brand | `brand-and-marketing-strategist` (Zoe) |
| Risks and go/no-go | `risk-manager` (Nadia) |
| Business plan or pitch | `business-plan-writer` (Clara) |
| "Is this fact correct?" | `research-librarian` (Owen) |

The full list of 27 experts is in [expert-roster.md](expert-roster.md).

---

## 4. Quick numbers without any agent

```text
/unit-economics-model --custom-share 0.6 --board 0.025
```
or
```bash
python3 .claude/skills/unit-economics-model/scripts/profit_model.py --help
```

## 5. Change the team itself

```text
/evolve-team Add a grants-and-incentives specialist focused on Florida and Palm Beach County programs.
/evolve-team Audit the team for overlapping agents and vague descriptions.
```
The meta-agent builds or edits the agent and skill files and updates the roster, the orchestrator's routing and `CLAUDE.md`. It then runs the validator.

## From a web browser: the Ask the Experts page
Once the site is deployed on Netlify with `ANTHROPIC_API_KEY` and `TEAM_PASSWORD` set (see `site/README.md`), open **Ask the Experts** in the site menu:
1. Enter the team password.
2. Pick one expert (for example *Walt: Site & Facilities Manager*) or **Whole team**, where Ada picks 2 to 5 experts and combines their answers.
3. Type the question and press **Ask**. The answers stream in as they're written.

The web version answers from each expert's instructions, skills, knowledge folder and the research pack, but it can't read new files, run the profit-model script or search the web. For the full version with tools and the cross-review round, use `/ask-team` in Claude Code.
