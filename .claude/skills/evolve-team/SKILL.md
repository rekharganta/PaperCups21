---
name: evolve-team
description: Create a new expert agent or skill, or improve, merge or audit existing ones, by delegating to the meta-agent. Use when the user wants to add or change members or capabilities of the paper cup expert team.
argument-hint: "[what to create or improve]"
context: fork
agent: meta-agent
background: false
disable-model-invocation: true
---

Request from the user: $ARGUMENTS

Carry out this request on the project's agent team following your workflow (understand → design → build → wire → validate → report).

- If the request is empty, run a team audit instead: list gaps in expertise, overlapping agents, vague descriptions, unused skills and validation errors, and propose (don't apply) the top 5 improvements.
- Always finish by running `python3 .claude/skills/agent-and-skill-authoring/scripts/validate_team.py` and include its summary in your report.
