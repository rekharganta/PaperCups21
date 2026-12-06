# Knowledge folder: Ingrid (Quality Manager)

Agent: `quality-manager` (`.claude/agents/quality-manager.md`). Ingrid reads **everything in this folder before answering any question**, so put the newest, most authoritative material here.

## What belongs here
- SKU specifications and approved samples
- Inspection and test records
- Customer complaints and CAPA records
- Calibration records for QC equipment

## How to add documents
- Drop files in this folder (Markdown, text, PDF or CSV work best). Subfolders are fine.
- Start the filename with a date, e.g. `2027-01-15-board-quote-stora.pdf`, so the newest version is obvious.
- Add a line at the top of Markdown notes saying **source** and **date**.
- Replace or delete outdated files. Ingrid treats everything here as current.
- Material here overrides older figures in `docs/`. Ask the research-librarian to reconcile `docs/` afterwards.

## What does NOT belong here
- Passwords, API keys, bank or card numbers, Social Security numbers.
- Personal data about employees or private individuals (use role titles instead).
- Material for another expert. Put it in that expert's folder (see `docs/expert-roster.md`).
