# 5. Operating Costs and Profit Model

All figures are steady state (Year 2–3) in 2026 dollars. Lines marked **(A)** are assumptions to replace with quotes.

## 5.1 Capacity

| Parameter | Value |
|---|---|
| Forming machines | 2 |
| Nameplate speed | ≈ 100–150 cups/min each |
| Effective speed (OEE ≈ 60%, size changes, downtime) | ≈ 75 cups/min ≈ **4,500 cups/hr per machine** (A) |
| One shift (8 h × 250 days) | 2 × 4,500 × 2,000 h ≈ **18M cups/yr** |
| Two shifts | ≈ 36M cups/yr |
| **Target volume for $50k after-tax profit** | **≈ 16.7M cups/yr (≈ 93% of one-shift capacity)** |

Plan: run one shift with overtime. Add a partial second shift once volume passes about 15M.

## 5.2 Unit economics (blended 8/12/16 oz, average ≈ 11 g board per cup)

| Per cup | Value | Basis |
|---|---|---|
| **Average selling price** | **$0.085** | 60% stock at $0.065 + 40% custom at $0.115 (A); benchmarks in file 03 |
| PE-free cupstock, incl. ≈ 15% trim and make-ready waste | $0.022 | ≈ 11 g × ≈ $1.70/kg. PE-coated cupstock is about $0.95–1.25/kg ([Yoonpak blog](https://www.yoonpak.com/?p=84787), indicative only). **A PE-free premium of ~40–60% is assumed (A).** |
| Inks, plates, adhesives | $0.003 | (A) |
| Sleeves, cartons, pallets, stretch wrap | $0.004 | (A) |
| Variable electricity | $0.001 | FPL GSD-1 non-fuel energy ≈ 3.6¢/kWh plus fuel and demand charges ([FPL](https://fpl.com/rates/pdf/new-customer-overview.pdf)) (A) |
| Outbound freight (local delivery, LTL) | $0.004 | (A) |
| Sales commissions and card fees | $0.003 | (A) |
| **Total variable cost** | **$0.037** | |
| **Contribution margin** | **$0.048 (≈ 56%)** | |

## 5.3 Annual fixed costs

| Line | Annual | Basis |
|---|---|---|
| Facility: 6,000 sf × ≈ $21/sf all-in (≈ $16 NNN asking + ≈ $5 taxes, insurance, CAM) | $126,000 | West Palm Beach industrial asking rent ≈ $15.3–16.2/sf NNN in Q3 2025–Q1 2026 ([CBRE Q1 2026](https://mktgdocs.cbre.com/2299/8c199522-eea7-461b-82cc-8d76a245f0ee-1225469254/Palm_Beach_Industrial_2026_Q1_.pdf); [Avison Young](https://www.avisonyoung.us/web/west-palm-beach/industrial-market-report)) |
| Payroll: $315k wages + ≈ 20% taxes and benefits (file 07) | $378,000 | |
| Insurance (property incl. windstorm, GL, product liability, workers' comp, auto) | $36,000 | Florida commercial property costs have risen sharply ([Claims Journal](https://www.claimsjournal.com/?p=323769)) (A) |
| Fixed utilities (HVAC and dehumidification, lighting, compressor idle, water, internet) | $15,000 | (A) |
| Maintenance and spare parts | $25,000 | (A) |
| Marketing (file 08) | $36,000 | |
| Professional fees (accounting, legal, certification renewals) | $18,000 | |
| Software, ERP/QuickBooks, phones, misc. | $20,000 | |
| Depreciation (≈ $463k over ≈ 10 yrs) | $48,000 | non-cash |
| Interest (≈ $500k debt at ≈ 6.5%) | $32,000 | (A) |
| **Total fixed** | **$734,000** | |

## 5.4 Profit at different volumes

| Cups/yr | Revenue | Contribution | Pre-tax profit |
|---|---|---|---|
| 9M (Year 1 ramp) | $765k | $432k | **–$302k** |
| 12M | $1.02M | $576k | –$158k |
| **15.3M (break-even)** | $1.30M | $734k | $0 |
| **16.7M (target)** | **$1.42M** | **$802k** | **≈ $68k → ≈ $50k after tax** |
| 18M (1-shift max) | $1.53M | $864k | $130k |
| 20M | $1.70M | $960k | $226k |
| 24M (partial 2nd shift; add ≈ $90k labor) | $2.04M | $1.15M | ≈ $330k |

After-tax uses a combined ≈ 26% rate (21% federal C-corp + 5.5% Florida corporate). For a pass-through LLC, the $68k flows to the owner, who also takes the $70k GM salary included in payroll.

**Plain-language answer to "what capacity gives $50k profit?":** a plant able to make **about 18M cups a year (≈ 1.5M a month, two machines on one shift)** that actually sells **about 16.7M cups (≈ $1.4M revenue)** at an average of 8.5¢ per cup.

## 5.5 Sensitivity: volume needed for $50k after tax

| Change | New contribution/cup | Cups needed | vs base |
|---|---|---|---|
| Base | $0.048 | 16.7M | — |
| Avg. price –$0.005 (more stock, less custom) | $0.043 | 18.7M | +2.0M (over 1-shift capacity) |
| Avg. price +$0.010 (custom share 60%) | $0.058 | 13.8M | –2.9M |
| Board cost +20% | $0.0436 | 18.4M | +1.7M |
| Rent +$3/sf | $0.048 | 17.1M | +0.4M |
| One fewer operator (–$50k) | $0.048 | 15.7M | –1.0M |

**Levers in order of impact:** (1) custom-print mix and price, (2) board cost (volume contracts, a second supplier), (3) volume and uptime. Fixed-cost trimming matters least.

## 5.6 Extra margin options not in the base model
- **Resale of fiber lids, sleeves and carriers** (kit selling). At an assumed 25–35% gross margin this could add $20–60k a year.
- **Paper straws, portion cups or soup cups** on the same machines with new molds.
- **Contract manufacturing** (white-label) for eco brands that lack U.S. production.

## Open questions (FP&A)
1. Replace the (A) lines with quotes: board per ton delivered to West Palm Beach, freight, insurance, FPL bill estimate.
2. Build a monthly 36-month P&L, cash-flow and balance sheet with ramp curves for each channel.
3. Model a working-capital squeeze: distributors pay in 45–60 days while board suppliers want 30 days or prepayment.
