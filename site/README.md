# Research website + "Ask the Experts" (Netlify)

Turns the research pack in `docs/` into a website, plus a generated **Meet the Expert Team** page and an interactive **Ask the Experts** page (`ask.html`) where you ask one expert, or the whole team, and get Claude-written answers. Netlify builds and publishes it automatically on every push to `main`.

**What's published:** `docs/*.md` (home, research chapters, roster, agent brains, how-to guide) and a team page showing each agent's name, role, model, voice and working style.
**What's NOT published as pages:** `knowledge/` folders (private quotes and documents), full agent prompts and skills (`.claude/`), and `sdk/`. Links to those files in the docs point to the GitHub repository instead.
**Search engines:** blocked by default (`noindex` meta tag + `robots.txt`). To allow indexing, set `ALLOW_INDEXING = "true"` in `netlify.toml` or in Netlify's environment variables.

## Deploy on Netlify (one time)
1. Sign in at https://app.netlify.com and choose **Add new project → Import an existing project → GitHub**.
2. Authorize Netlify and pick the **PaperCups21** repository, branch **main**.
3. Leave the build settings empty. Netlify reads them from `netlify.toml` at the repo root:
   - Base directory: `site`
   - Build command: `npm ci && npm run build`
   - Publish directory: `site/dist`
4. Click **Deploy**. Every later push to `main` that changes `docs/`, the agents or `site/` redeploys automatically.

> The site is public to anyone with its URL. To restrict access, use Netlify's password protection or site access controls (available on paid plans), or keep the repository's content non-sensitive.

## Turn on "Ask the Experts" (one time)
The Ask page is password-protected and stays switched off until you set these in Netlify → **Project configuration → Environment variables** (mark the first two as secret; never put them in a file in the repo):

| Variable | Required | What it does |
|---|---|---|
| `ANTHROPIC_API_KEY` | yes | Your Claude API key from https://platform.claude.com. Used only by the server-side functions, never sent to the browser. |
| `TEAM_PASSWORD` | yes | The shared password people type on the Ask page. Use a long one. |
| `DAILY_BUDGET_USD` | no (default `5`) | Spending cap per UTC day. When estimated spend reaches it, asking pauses until midnight UTC. |
| `EXPERT_EFFORT` | no (default `medium`) | How hard single experts and Ada's synthesis think: `low`, `medium` or `high`. |

Then trigger a redeploy (**Deploys → Trigger deploy**). Set a spend limit in the Claude Console too, as a second safety net.

### How it works
- **One expert:** the page calls `/api/ask`. The function builds a system prompt from the expert's agent file, its domain skills, its `knowledge/<agent>/` files and the whole research pack, calls Claude with that expert's brain (Opus 5.5, Sonnet 5.5 or Haiku 5.5) and streams the answer back.
- **Whole team:** `/api/team-plan` has Ada pick 2 to 5 experts and give each a focus. The page asks them in parallel through `/api/ask`, then `/api/team-synthesize` streams Ada's combined answer. It's a lighter `/ask-team`: one round plus synthesis, with no cross-review round, file access or web search.
- **Prompt caching:** the research pack and each expert's material are cached, so repeat questions cost much less. Rough costs: a few cents for one expert, about $0.20 to $0.60 for the whole team.
- **Privacy:** agent prompts and knowledge files are bundled into the functions at build time (`netlify/lib/agents-data.mjs`, generated and git-ignored) and are never published as web pages. The browser only sees names and roles. Because the knowledge folders go to Claude, keep secrets and personal data out of them (see each folder's README).
- **Stop, time limits and retry:** while answers are running, a **Stop** button cancels every request, and the server stops the matching Claude call so it stops costing money. The server sends a keep-alive every 10 seconds; if the page hears nothing for 45 seconds, or an answer passes 4 minutes, or the connection ends before the answer is complete, the card says what happened and offers **Try again**. Claude calls themselves time out after 2 minutes, with one retry.
- **Spending cap:** each call's estimated cost is added to a per-day counter in Netlify Blobs (`ask-usage` store). If Blobs can't be reached, asking pauses rather than running uncapped.
- **Files:** `build-agents-data.mjs` (bundles the prompts), `netlify/lib/core.mjs` (password, cap, prompts, streaming), `netlify/functions/*.mjs` (`ask`, `team-plan`, `team-synthesize`, `status`), `ask.js` (page script; Markdown is rendered with raw HTML escaped).

## Build and preview locally
```bash
cd site
```
```bash
npm ci
```
```bash
npm run build
```
```bash
npx --yes serve dist
```
Then open the URL it prints (usually http://localhost:3000). The Ask page needs the functions, so to try it locally use the Netlify CLI with the variables above set in your shell: run `npx netlify-cli dev` from the repo root.

## How the static pages are built
- `build.mjs` converts each Markdown file with `marked`, rewrites `.md` links to `.html`, adds a sidebar menu, and writes everything to `dist/`.
- `style.css` gives a clean, mobile-friendly layout that also follows the system's dark mode.
- To add a page, add a Markdown file to `docs/` and it appears on the next build. Pages named `NN-*.md` show under "Research".
