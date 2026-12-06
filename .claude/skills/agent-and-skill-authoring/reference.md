# Frontmatter reference (from the Claude Code docs, read 2026-12)

## Subagents: `.claude/agents/*.md`
Required: `name`, `description`. The body becomes the system prompt.

| Field | Values / notes |
|---|---|
| `name` | unique, max 256 chars, no `:`, not starting with `-` |
| `description` | when Claude should delegate; include "use proactively" to encourage auto-delegation; keep brief |
| `tools` | comma list or YAML list; omitted = inherit all. `Agent(a, b)` restricts spawnable types only when the agent runs as the main thread (`claude --agent`) |
| `disallowedTools` | removed first, then `tools` resolves against the rest |
| `model` | `sonnet`, `opus`, `haiku`, `fable`, full model ID, or `inherit` |
| `permissionMode` | `default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan` |
| `maxTurns` | integer |
| `skills` | list of skills whose **full content is preloaded** at startup (first 32). Doesn't restrict the Skill tool |
| `mcpServers` | server names or inline configs |
| `hooks` | `PreToolUse`, `PostToolUse`, `Stop`, active only while the agent runs |
| `memory` | `user`, `project` (→ `.claude/agent-memory/<name>/`), `local` |
| `background` | `true` = always run in the background |
| `effort` | `low`, `medium`, `high`, `xhigh`, `max` |
| `isolation` | `worktree` |
| `color` | `red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, `cyan` |
| `initialPrompt` | first turn when run via `--agent` |
| `omitClaudeMd` | `true` skips CLAUDE.md |

Nesting: subagents can spawn subagents (default depth up to 3; env `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`). Background subagents get a reduced tool set that may exclude `Agent`. That is why the team offers `claude --agent orchestrator` and `/ask-team` (main-thread orchestration).

Invocation: natural language, `@agent-<name>`, or `claude --agent <name>` (whole session). A project default is possible via `.claude/settings.json` `{ "agent": "<name>" }`.

## Skills: `.claude/skills/<name>/SKILL.md`
All fields optional; `description` recommended.

| Field | Notes |
|---|---|
| `name` | defaults to the folder name; becomes `/name` |
| `description` | key use case first; with `when_to_use` truncated at 1,536 chars |
| `when_to_use` | extra trigger phrases |
| `argument-hint` | e.g. `[question]` |
| `arguments` | named positional args → `$name` |
| `disable-model-invocation` | `true` = only the user can invoke; **cannot be preloaded into subagents** |
| `user-invocable` | `false` = hidden from the `/` menu; Claude can still use it |
| `allowed-tools` / `disallowed-tools` | tools pre-approved or removed while active |
| `model`, `effort` | per-skill overrides |
| `context: fork` + `agent: <type>` | run the skill as a task in a subagent (no conversation history) |
| `background` | with fork; `false` = wait for the result |
| `paths` | globs that limit auto-activation |
| `hooks`, `shell`, `metadata`, `license`, `compatibility` | see docs |

Substitutions: `$ARGUMENTS`, `$ARGUMENTS[N]`/`$N`, `$name`, `${CLAUDE_SKILL_DIR}`, `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_SESSION_ID}`.
Dynamic context: `` !`command` `` at line start or after whitespace runs before the content reaches Claude.
Size: SKILL.md < 500 lines; after compaction only the first 5,000 tokens per skill are kept, so put key rules first.
