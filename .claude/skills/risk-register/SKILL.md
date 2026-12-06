---
name: risk-register
description: Maintain and apply the venture's risk register — likelihood × impact scoring, top risks R1–R14, mitigations, owners, triggers and go/no-go gates. Use to assess a decision's risk, add a new risk or run a pre-mortem.
user-invocable: false
---

# Risk register

Scoring: Likelihood 1–5 × Impact 1–5. ≥ 15 = critical, 10–14 = high, 6–9 = medium.

## Current top risks (docs/09)
R1 volume shortfall (20) · R2 price pressure (16) · R3 "plastic-free" claim (15) · R4 technical performance (12) · R5 board supply/cost (12) · R6 hurricanes and insurance (12) · R7 capital/cash (12) · R14 fire (10).

## For any new decision
1. **Pre-mortem:** "It is 18 months later and this failed. Why?" List 5 causes.
2. Score each cause. Add new risks with the next free R-number.
3. For each risk ≥ 10: mitigation, owner (an expert agent), **early-warning trigger** (a metric and threshold), and contingency.
4. Check impact on the profit model (e.g. a 20% board-cost rise adds 1.7M cups to the target volume).
5. Re-check the three go/no-go gates.

Output: a register table `ID | risk | L | I | score | mitigation | owner | trigger | status`.
