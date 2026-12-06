---
name: pricing-and-quoting
description: Price lists, custom-print quotes and contract pricing for plastic-free paper cups — tiered pricing by size, colors and quantity, setup and plate fees, board-cost escalators, distributor margins and minimum price floors. Use whenever a price, quote or discount is being set.
user-invocable: false
---

# Pricing and quoting

## Price architecture (12 oz reference; scale by board weight for 8 oz ≈ 0.8×, 16 oz ≈ 1.25×)
| Channel / quantity | Price per cup |
|---|---|
| Distributor stock | $0.060–0.070 |
| Direct stock (case) | $0.085–0.11 |
| Custom 5k–25k (1–2 colors) | $0.12–0.16 + setup/plates $150–300 per design |
| Custom 25k–250k | $0.09–0.12 |
| Contract > 1M/yr | $0.075–0.09 with an index-linked board escalator |

## Rules
- **Floor:** never quote custom below $0.09 or stock below variable cost plus $0.02.
- Each quote shows: unit price, setup, lead time (custom 5–10 business days), MOQ, validity (30 days), board escalator clause, freight terms, payment terms (deposit 50% for first custom orders).
- Check every price change with `unit-economics-model`. A blended −$0.005 adds ≈ 2M cups to the volume needed.
- Distributor pricing must leave them 20–30% margin versus the street price of PLA-lined competitors ($0.10–0.15 list).
- Upsell: fiber lids, sleeves, carriers (kit pricing).

## Quote template
`Customer | SKU (size, wall, colors) | qty | unit price | setup | total | lead time | valid until | terms | claims approved for print`
