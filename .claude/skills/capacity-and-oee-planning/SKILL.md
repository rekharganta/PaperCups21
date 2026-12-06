---
name: capacity-and-oee-planning
description: Production capacity, OEE, shift and scheduling planning for the cup plant — machine hours, effective speed, changeovers, size mix, print/die-cut/forming balance and when to add shifts or machines. Use for capacity, throughput, scheduling or bottleneck questions.
user-invocable: false
---

# Capacity and OEE planning

**OEE = availability × performance × quality.** Base case ≈ 60%: nameplate ≈ 125 cups/min → ≈ 75 effective → 4,500 cups/hr per machine.

| Configuration | Hours/yr | Cups/yr |
|---|---|---|
| 1 machine, 1 shift | 2,000 | ≈ 9M |
| 2 machines, 1 shift | 2,000 | ≈ 18M |
| 2 machines, 2 shifts | 4,000 | ≈ 36M |

Target 16.7M cups/yr = **93% of one-shift capacity**. Plan overtime or a partial second shift above ≈ 15M.

## Planning rules
- **Balance the line:** printing and die-cutting run sheet-fed or roll-fed ahead of forming. Check that the press (m/min) covers forming demand per size.
- **Changeovers:** group by size, then by print job. Custom runs (5–25k) cost proportionally more changeover time. Model ≥ 30–60 min per size change and 15–30 min per print job.
- **Seasonality:** South Florida peaks Nov–Apr (season) and around events. Build stock cups ahead.
- **Inventory:** finished stock cups of 2–4 weeks for distributors; board of 6–8 weeks.
- **Triggers:** add the second machine at ≥ 0.7M cups/month sustained (gate 3); add a shift at > 85% utilization.

Output: a weekly schedule or capacity table with assumptions, plus the binding constraint.
