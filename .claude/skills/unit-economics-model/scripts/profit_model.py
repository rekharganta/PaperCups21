#!/usr/bin/env python3
"""Paper cup plant profit model. Base case mirrors docs/05-operating-costs-and-profit-model.md."""
import argparse

p = argparse.ArgumentParser(description=__doc__)
p.add_argument("--stock-price", type=float, default=0.065)
p.add_argument("--custom-price", type=float, default=0.115)
p.add_argument("--custom-share", type=float, default=0.40)
p.add_argument("--board", type=float, default=0.022)
p.add_argument("--inks", type=float, default=0.003)
p.add_argument("--packaging", type=float, default=0.004)
p.add_argument("--power", type=float, default=0.001)
p.add_argument("--freight", type=float, default=0.004)
p.add_argument("--commissions", type=float, default=0.003)
p.add_argument("--fixed", type=float, default=734_000)
p.add_argument("--tax-rate", type=float, default=0.26)
p.add_argument("--target-after-tax", type=float, default=50_000)
p.add_argument("--capacity", type=float, default=18e6, help="one-shift capacity, cups/yr")
p.add_argument("--volume", type=float, action="append", help="volume(s) to evaluate; repeatable")
a = p.parse_args()

price = (1 - a.custom_share) * a.stock_price + a.custom_share * a.custom_price
var = a.board + a.inks + a.packaging + a.power + a.freight + a.commissions
uc = price - var
if uc <= 0:
    raise SystemExit(f"Contribution per cup is {uc:.4f} <= 0: the plant loses money on every cup.")
pretax_target = a.target_after_tax / (1 - a.tax_rate)
be = a.fixed / uc
need = (a.fixed + pretax_target) / uc

print(f"Average price        ${price:.4f}/cup")
print(f"Variable cost        ${var:.4f}/cup")
print(f"Contribution         ${uc:.4f}/cup ({uc/price:.0%})")
print(f"Fixed costs          ${a.fixed:,.0f}/yr")
print(f"Break-even           {be/1e6:.2f}M cups/yr ({be/12/1e6:.2f}M/month)")
print(f"For ${a.target_after_tax:,.0f} after tax (${pretax_target:,.0f} pre-tax): "
      f"{need/1e6:.2f}M cups/yr = ${need*price/1e6:.2f}M revenue = {need/a.capacity:.0%} of one-shift capacity")
if need > a.capacity:
    print("WARNING: target volume exceeds one-shift capacity; add a second shift (≈ +$90k fixed) or change the price mix.")
print()
vols = a.volume or [9e6, 12e6, be, need, a.capacity, 20e6, 24e6]
print(f"{'cups/yr':>10} {'revenue':>12} {'contrib':>12} {'pre-tax':>12} {'after-tax':>12}")
for v in sorted(vols):
    pt = v * uc - a.fixed
    at = pt * (1 - a.tax_rate) if pt > 0 else pt
    print(f"{v/1e6:>9.1f}M {v*price:>12,.0f} {v*uc:>12,.0f} {pt:>12,.0f} {at:>12,.0f}")
