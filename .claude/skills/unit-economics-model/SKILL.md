---
name: unit-economics-model
description: Profit model for the paper cup plant — contribution per cup, fixed costs, break-even and volume needed for a target profit, plus sensitivity. Use for any question about profit, break-even, pricing impact, cost changes or "what volume do we need". Run the bundled script instead of doing arithmetic by hand.
argument-hint: "[--stock-price 0.065 --custom-price 0.115 --custom-share 0.4 --board 0.022 --fixed 734000 --volume 16.7e6]"
---

# Unit economics model

Model: `profit = volume × (avg_price − variable_cost) − fixed_costs`

- `avg_price = (1 − custom_share) × stock_price + custom_share × custom_price`
- `variable_cost = board + inks + packaging + power + freight + commissions`
- After-tax profit ≈ pre-tax × (1 − 0.26) (C-corp: 21% federal + 5.5% FL)

## Run it
```bash
python3 ${CLAUDE_SKILL_DIR}/scripts/profit_model.py                    # base case + volume table
python3 ${CLAUDE_SKILL_DIR}/scripts/profit_model.py --custom-share 0.6  # scenario
python3 ${CLAUDE_SKILL_DIR}/scripts/profit_model.py --board 0.0264 --target-after-tax 50000
```
If `${CLAUDE_SKILL_DIR}` isn't expanded, the script is at `.claude/skills/unit-economics-model/scripts/profit_model.py`. `--help` lists every input.

## Base inputs (docs/05)
| Input | Value |
|---|---|
| stock / custom price | $0.065 / $0.115, custom share 40% |
| board, inks, packaging, power, freight, commissions | 0.022, 0.003, 0.004, 0.001, 0.004, 0.003 |
| fixed costs | $734,000 |
| capacity (1 shift) | 18M cups/yr |

## How to report
- Always show: avg price, contribution/cup, break-even volume, volume for the target, % of one-shift capacity.
- Flag a scenario as **infeasible on one shift** when the needed volume exceeds 18M (a second shift adds ≈ $90k fixed).
- State which inputs you changed and why.
