# Knowledge folder: Priya (Market Analyst)

Agent: `market-analyst` (`.claude/agents/market-analyst.md`). Priya reads **everything in this folder before answering any question**, so put the newest, most authoritative material here.

## What belongs here
- Market research reports and excerpts
- Outlet counts (DBPR licenses, Census County Business Patterns extracts)
- Tourism and economic statistics for Palm Beach County
- Trend articles on PE-free / PFAS-free packaging

## How to add documents
- Drop files in this folder (Markdown, text, PDF or CSV work best). Subfolders are fine.
- Start the filename with a date, e.g. `2027-01-15-board-quote-stora.pdf`, so the newest version is obvious.
- Add a line at the top of Markdown notes saying **source** and **date**.
- Replace or delete outdated files. Priya treats everything here as current.
- Material here overrides older figures in `docs/`. Ask the research-librarian to reconcile `docs/` afterwards.

## What does NOT belong here
- Passwords, API keys, bank or card numbers, Social Security numbers.
- Personal data about employees or private individuals (use role titles instead).
- Material for another expert. Put it in that expert's folder (see `docs/expert-roster.md`).
