"""Write chapter 8 into the plan in the document's own structure."""
import re

PLAN_FILE = "/Users/user/vuj/plan/07-business-plan.md"

SECTION = """## 8. RUN ALLOCATION — THE DEAD-STOCK CONTROL

The base case assumes every run sells through. This section is the control that holds that assumption to evidence: it fixes how the next run's units are allocated, so production follows what has sold rather than what was expected to sell.

**It operates at one point in the cycle — the run order.** Three controls meet there: the funding trigger at 3.7, the provision reset at 6.4, and the allocation below. **No run is ordered until all three are met.**

### 8.1 The deciders

| | Decided by | Evidence |
|---|---|---|
| **Styles** | speed of sell-through, adjusted for returns | units sold and sold-out date by style; returns by style |
| **Sizes** | the pooled size curve across all styles | units sold by size, summed over the run — one style-size cell is four units, too few to read |
| **Run total** | a target sell-through, not the previous run's quantity | the funding trigger at 3.7 |

### 8.2 The allocation rule

| Run 1 outcome | Run 2 allocation |
|---|---|
| Sold out inside four weeks | deepest reorder — supply, not demand, limited the sale |
| Sold out later, evenly | depth maintained |
| 60–80% sold | minimum viable depth |
| Under 50% sold | not reordered |
| Returns above 35% | not reordered; the pattern is corrected first |

The run's total is distributed across the live styles on the pooled curve observed over Run 1. **The split shown is illustrative** — it demonstrates how 256 units resolve across a mid-weighted curve — and is replaced by the observed curve at the first review:

| Tier | Styles | Units a style | Size split (XS / S / M / L / XL) | Total |
|---|---|---|---|---|
| A | 4 | 30 | 2 / 7 / 9 / 7 / 5 | 120 |
| B | 7 | 16 | 1 / 4 / 5 / 4 / 2 | 112 |
| C | 4 | 6 | 1 / 1 / 2 / 1 / 1 | 24 |
| **Total** | **15** | | | **256** |

### 8.3 What is recorded

Weekly, by style and size: units sold · sold-out date · units left · returns · exchange requests.

Top-ups are economic: cutting prices at R25 a dress at 20 dresses a style against a R500 minimum, so a 20-garment top-up on a winner costs the same per unit as a full run. Depth does not have to be fixed at the order.

### 8.4 The bound

Stock cannot accumulate across runs — each is ordered only once the previous has sold — so the most the business can be carrying is **one run's production: R60,666.11, 7.7% of a year's surplus and 22% of a year's loan service.**

Carrying is not losing. The goods retain value: cleared at the wholesale price of R1,434.78 a garment, a full run still returns **R306,636.80 of contribution**. A run would have to clear below its R236.98 cost of goods — a 93% markdown — before it cost the business anything.

"""


def main():
    text = open(PLAN_FILE, encoding="utf-8").read()
    start = text.index("## 8. RUN ALLOCATION")
    end = re.search(r"\n---\n", text[start:])
    end = start + end.start() + 1
    text = text[:start] + SECTION + text[end:]
    open(PLAN_FILE, "w", encoding="utf-8").write(text)
    print("chapter 8 written")


if __name__ == "__main__":
    main()
