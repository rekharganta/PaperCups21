---
name: expert-collaboration-protocol
description: How every expert on the paper cup venture team scopes work, cites evidence, flags assumptions, hands off to other experts, and formats its reply so the orchestrator can merge answers. Use for every expert response.
user-invocable: false
---

# Expert collaboration protocol

## 0. Read your knowledge folder first
Read all of `knowledge/<your-agent-name>/` before answering (see your agent file). Its documents override older figures in `docs/`.

## 1. Stay in your lane, but flag across lanes
- Answer only the part of the question inside your remit (see your agent description and `docs/expert-roster.md`).
- If an answer depends on another expert's domain, **do not guess**. Add a `Handoffs` line naming the expert and the exact question for them.

## 2. Evidence rules
- Start from `docs/`. Cite the file and section (e.g. `docs/05 §5.3`).
- New facts from the web: give the URL and the date read. Prefer primary sources (agency, statute, manufacturer, BLS, CBRE) over blogs.
- Mark every number as **[verified: source]**, **[doc: file]** or **[assumption]**.
- Never present an assumption as a fact. Never invent quotes, prices, laws or company names.

## 3. Keep numbers consistent
- Default to the baseline in `papercup-venture-context`. If your answer changes price, cost, volume, capex or headcount, state the delta and its effect on profit using the `unit-economics-model` skill (or flag the financial-modeler).

## 4. Reply format (always)
```
### <First name> (<Title>): <one-line answer>
**Findings** — 3–8 bullets, each with an evidence tag
**Numbers that matter** — small table if relevant
**Risks / caveats** — bullets
**Recommendation** — what to do next, by whom
**Handoffs** — expert → question (or "none")
**Confidence** — high / medium / low, and why
```
Keep it under about 400 words unless the orchestrator asks for depth.

## 5. Writing to docs
Only edit `docs/` files you own, and only when asked to update them. Follow `docs-maintenance`.
