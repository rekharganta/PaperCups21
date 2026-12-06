---
name: docs-maintenance
description: Rules for editing the research pack in docs/ so it stays internally consistent — ownership, the headline table, assumptions register, sources list and change notes. Use whenever an agent is asked to update or add a docs/ file.
user-invocable: false
---

# Docs maintenance rules

- **Ownership:** each `docs/NN-*.md` file has an owner listed in `docs/expert-roster.md`. Edit only your own files unless the orchestrator or user says otherwise.
- **Single source for numbers:** `docs/05-operating-costs-and-profit-model.md` is canonical for price, cost, volume and profit. If you change any of these:
  1. Recompute with `python3 .claude/skills/unit-economics-model/scripts/profit_model.py`.
  2. Update docs/05 tables.
  3. Update the headline table in `docs/README.md` and in `.claude/skills/papercup-venture-context/SKILL.md`.
- **Assumptions:** new or changed assumptions go into `docs/10-sources-and-assumptions.md` §10.2 with an A-number. Mark them **(A)** where used.
- **Sources:** every new URL goes into `docs/10` §10.1 under the right heading.
- **Open questions:** close answered ones (strike through and note the answer); add new ones at the end of the file.
- **Style:** short sentences, tables for numbers, no unexplained jargon, dates in YYYY-MM.
- **Change note:** end the edit with a line `_Updated YYYY-MM-DD by <agent>: <what changed>_` at the bottom of the file.
