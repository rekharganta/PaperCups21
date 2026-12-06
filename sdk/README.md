# Ask Walt: Claude Agent SDK runner

A small Node.js script that loads **Walt, the Site & Facilities Manager** (`.claude/agents/site-and-facilities-manager.md`) together with his knowledge folder (`knowledge/site-and-facilities-manager/`), asks him the question you type on the command line, and prints his answer.

Built on the [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview) (`@anthropic-ai/claude-agent-sdk`) and its [subagents](https://code.claude.com/docs/en/agent-sdk/subagents) support.

## 1. Install
Requires **Node.js 18.14 or newer** (`node --version`). From the project root:

```bash
cd sdk
```
```bash
npm install
```

## 2. Set your Anthropic API key
Get a key at https://console.anthropic.com/ (Settings → API keys).

macOS / Linux (bash or zsh):
```bash
export ANTHROPIC_API_KEY="sk-ant-...your key..."
```

Windows PowerShell:
```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-...your key..."
```

The key lasts only for the current terminal window. Never commit it to the repo or paste it into a file in this project.

## 3. Run it
```bash
node ask.mjs "Which industrial areas of West Palm Beach should we tour first, and what should we check at each site?"
```
or, via npm:
```bash
npm run ask -- "What lease terms should we push for on a 6,000 sf flex space?"
```

The answer prints to the terminal (stdout). Progress, turn count and cost print to stderr, so you can save just the answer:
```bash
node ask.mjs "Score a 6,200 sf site with 20 ft clear height at \$16.50/sf NNN" > walt-answer.md
```

### Check the agent loads, without an API call
```bash
node ask.mjs --dry-run "test"
```
This shows Walt's model, tools, preloaded skills, the knowledge files that were loaded, and the start of his system prompt.

### Options
| Option | What it does |
|---|---|
| `--dry-run` | Load and show the agent and knowledge folder; don't call the API |
| `--agent <id or first name>` | Ask a different expert, e.g. `--agent pricing-strategist` or `--agent victor` (default: Walt) |
| `--model opus\|sonnet\|haiku` | Override the model set in the agent file (Walt uses `sonnet`) |
| `--max-turns N` | Cap the agent's tool-use turns (default 15) |
| `-v`, `--verbose` | Show each tool the agent calls |

## How it works
1. Reads `.claude/agents/site-and-facilities-manager.md`, parsing the YAML frontmatter (model, tools, skills) and the Markdown body (Walt's role, persona and rules).
2. Reads every text file in `knowledge/site-and-facilities-manager/` (`.md`, `.txt`, `.csv`, `.json`…) and appends it to Walt's system prompt. PDFs and other binary files are listed by path, so Walt can open them with the Read tool.
3. Defines Walt with the SDK's `agents` option and runs the session **as** him with `agent: "site-and-facilities-manager"`, the SDK equivalent of `claude --agent site-and-facilities-manager`.
4. Uses `settingSources: ["project"]` and `cwd` set to the project root, so `CLAUDE.md`, the project skills (preloaded via `skills`) and `docs/` are available. User-level settings in `~/.claude` are not loaded.
5. Tools are **read-only**: Read, Grep, Glob, WebSearch, WebFetch, skills, and the profit-model script. `permissionMode: "dontAsk"` denies everything else, so Walt can't edit files.
6. Prints the final `result` message.

To give Walt new information, drop files into `knowledge/site-and-facilities-manager/` (see the README there) and run the script again.

## Troubleshooting
- **`Native CLI binary for <platform> not found`**: the SDK ships a native binary as an optional dependency. Reinstall without skipping optional deps: `rm -rf node_modules && npm install`.
- **Authentication errors (401)**: check that `ANTHROPIC_API_KEY` is set in the same terminal: `echo $ANTHROPIC_API_KEY | cut -c1-10`.
- **"Agent stopped: error_max_turns"**: raise `--max-turns`.
- **"No agent … in .claude/agents/"**: run from inside `sdk/`, or check the ID or first name in `docs/expert-roster.md`.
