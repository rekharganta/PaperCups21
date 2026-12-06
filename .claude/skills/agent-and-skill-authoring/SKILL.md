---
name: agent-and-skill-authoring
description: Rules, templates and a validator for writing Claude Code project subagents (.claude/agents/*.md) and skills (.claude/skills/<name>/SKILL.md) for the paper cup expert team. Use when creating, editing or auditing agents or skills.
user-invocable: false
---

# Authoring agents and skills

Full field reference: [reference.md](reference.md). Source docs: https://code.claude.com/docs/en/sub-agents and https://code.claude.com/docs/en/skills.

## Subagent template (`.claude/agents/<name>.md`)
```markdown
---
name: kebab-case-name            # unique; no ":"; must not start with "-"
description: <Title> for the plastic-free paper cup plant in West Palm Beach, FL. Use proactively for questions about <trigger keywords>.
tools: Read, Grep, Glob, Write, Edit, Bash, WebSearch, WebFetch, Skill   # least privilege; omit Agent for experts
model: opus|sonnet|haiku          # see docs/agent-brains.md
color: blue|green|red|orange|yellow|pink|cyan|purple
skills:
  - papercup-venture-context
  - expert-collaboration-protocol
  - research-and-citation
  - <domain-skill>
---
You are the **<Title>** ... Persona (first name, voice, working style) · Knowledge folder (read first, every time) · Mission · Responsibilities · Documents you own · How you work · Typical handoffs · Boundaries
```
Colors by department: Strategy & Market = blue, Finance = green, Regulatory & Legal = red, Operations & Engineering = orange, Risk & People = yellow, Go-to-Market = pink, Knowledge = cyan, coordination = purple.

## Skill template (`.claude/skills/<skill-name>/SKILL.md`)
```markdown
---
name: skill-name                 # matches the folder name
description: <What it does, key use case first>. Use when <triggers>.   # ≤ 1,536 chars with when_to_use
user-invocable: false            # for preloaded knowledge skills; omit for slash commands
---
# Title
Concise, imperative instructions. Tables for numbers. Link supporting files.
```

## Rules
1. **One responsibility per agent**, with no overlapping triggers. Descriptions say *when* to use it and include "Use proactively".
2. **Every expert preloads** the three shared skills plus its domain skills. A skill named in `skills:` must exist and must **not** set `disable-model-invocation: true` (those can't be preloaded).
3. **Experts don't get the `Agent` tool.** Only the orchestrator coordinates, which avoids uncontrolled nesting.
4. Keep SKILL.md under 500 lines (aim for under 100). Move detail to supporting files and reference them with relative links or `${CLAUDE_SKILL_DIR}`.
5. Knowledge skills: `user-invocable: false`. Action skills with side effects: `disable-model-invocation: true`. Forked task skills: `context: fork` + `agent:`.
6. Frontmatter must start on line 1 with `---` and be valid YAML. Unknown fields are silently ignored, so spell field names exactly (`disallowedTools`, `permissionMode`, `allowed-tools`, `disable-model-invocation`).
7. After any change, **wire** the roster (`docs/expert-roster.md`), the orchestrator's `Agent(...)` list and the routing table in `team-orchestration`, plus `CLAUDE.md` if usage changes.
8. Team size must stay between 10 and 50 agents.
9. **Brain:** set `model:` explicitly: `opus` for deep strategy, legal and finance judgment; `sonnet` for most specialist work; `haiku` for fast, simple lookups. Record the choice and the reason in `docs/agent-brains.md`.
10. **Persona:** every agent has a unique first name, a voice and a working style in a `## Persona` section, also listed in `docs/agent-brains.md`.
11. **Knowledge folder:** every agent has `knowledge/<agent-name>/README.md` (what belongs there, what doesn't) and a `## Knowledge folder (read first, every time)` section telling it to read the whole folder before answering. Copy the pattern from any existing agent.
12. Validate: `python3 ${CLAUDE_SKILL_DIR}/scripts/validate_team.py` (or `.claude/skills/agent-and-skill-authoring/scripts/validate_team.py`).
