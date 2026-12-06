# Research website (Netlify)

Turns the research pack in `docs/` into a static website, plus a generated **Meet the Expert Team** page built from the agent files. Netlify builds and publishes it automatically on every push to `main`.

**What's published:** `docs/*.md` (home, research chapters, roster, agent brains, how-to guide) and a team page showing each agent's name, role, model, voice and working style.
**What's NOT published:** `knowledge/` folders (private quotes and documents), full agent prompts and skills (`.claude/`), and `sdk/`. Links to those files in the docs point to the GitHub repository instead.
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
Then open the URL it prints (usually http://localhost:3000).

## How it works
- `build.mjs` converts each Markdown file with `marked`, rewrites `.md` links to `.html`, adds a sidebar menu, and writes everything to `dist/`.
- `style.css` gives a clean, mobile-friendly layout that also follows the system's dark mode.
- To add a page, add a Markdown file to `docs/` and it appears on the next build. Pages named `NN-*.md` show under "Research".
