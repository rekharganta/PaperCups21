# Knowledge folder: Amara (Trade & Customs Specialist)

Agent: `trade-and-customs-specialist` (`.claude/agents/trade-and-customs-specialist.md`). Amara reads **everything in this folder before answering any question**, so put the newest, most authoritative material here.

## What belongs here
- Customs broker advice and binding rulings
- Commercial invoices, packing lists, bills of lading
- Tariff notices (Section 301, Federal Register) relevant to our imports
- Landed-cost worksheets

## How to add documents
- Drop files in this folder (Markdown, text, PDF or CSV work best). Subfolders are fine.
- Start the filename with a date, e.g. `2027-01-15-board-quote-stora.pdf`, so the newest version is obvious.
- Add a line at the top of Markdown notes saying **source** and **date**.
- Replace or delete outdated files. Amara treats everything here as current.
- Material here overrides older figures in `docs/`. Ask the research-librarian to reconcile `docs/` afterwards.

## What does NOT belong here
- Passwords, API keys, bank or card numbers, Social Security numbers.
- Personal data about employees or private individuals (use role titles instead).
- Material for another expert. Put it in that expert's folder (see `docs/expert-roster.md`).
