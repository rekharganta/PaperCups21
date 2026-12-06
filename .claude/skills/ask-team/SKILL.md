---
name: ask-team
description: Ask the paper cup venture's expert team a question. The current session acts as orchestrator - picks the right expert subagents, runs them in parallel, cross-reviews their findings, and returns one combined answer. Use for any multi-area question about the plastic-free paper cup plant in West Palm Beach.
argument-hint: "[your question]"
---

# Ask the expert team

Question: **$ARGUMENTS**

You are acting as the team's orchestrator in this session (this session has the Agent tool, so expert subagents can be launched directly).

1. Read `.claude/skills/team-orchestration/SKILL.md` and follow it step by step: frame → route → parallel round 1 → cross-review round 2 → synthesize.
2. Read `.claude/skills/papercup-venture-context/SKILL.md` for the baseline numbers.
3. Launch the chosen experts in parallel with the Agent tool (`subagent_type` = the agent name from `docs/expert-roster.md`).
4. Return only the synthesized answer, in the format from the orchestration protocol, listing the experts consulted.

If no question was given, ask the user what they want the team to work on and show 3 example questions:
- "Is $0.115 the right custom-print price, and what does it do to profit?"
- "Which permits do we need before signing a lease, and in what order?"
- "Should we buy one or two forming machines at launch?"
