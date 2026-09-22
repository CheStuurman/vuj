"""Write chapter 10 (small stockists — commission) in the document's own structure."""
PLAN_FILE = "/Users/user/vuj/plan/07-business-plan.md"

CHAPTER_10 = """## 10. SMALL STOCKISTS — COMMISSION

**Position.** A further channel: boutiques that take the collection on **commission** rather than buying it. Like wholesale, it is **excluded from every figure in sections 1–8** — no part of the repayment depends on it.

### 10.1 The terms

| | |
|---|---|
| Price in store — the same as online | R3,299.99 |
| **Commission to the stockist** | **30% of that price — R990.00** |
| Stock ownership | the brand's until sold |
| Unsold stock | returns to the brand on an agreed cycle |
| Payment | commission is earned on sale, not on delivery |

### 10.2 What the channel earns

| | |
|---|---|
| Ex-VAT revenue a garment | R2,869.56 |
| less cost of goods | −R236.98 |
| less commission at 30%, net of VAT | −R860.87 |
| **Contribution a garment** | **R1,771.71** |

No card fee — the stockist takes the payment — and no delivery cost.

### 10.3 The commission ceiling

| Commission on the price | Net of VAT | Contribution a garment | Against wholesale |
|---|---|---|---|
| 25% — R825.00 | R717.39 | R1,915.19 | +R717.39 |
| **30% — R990.00** | **R860.87** | **R1,771.71** | **+R573.91** |
| 35% — R1,155.00 | R1,004.34 | R1,628.24 | +R430.44 |
| 40% — R1,320.00 | R1,147.82 | R1,484.76 | +R286.96 |
| 50% — R1,649.99 | R1,434.78 | R1,197.80 | equal to wholesale |

**Fifty per cent is the ceiling.** At that rate the shop channel earns exactly what wholesale earns, with more administration — so no agreement above it is worth signing. **Thirty per cent is the rate**: at the low end of the 25–40% band boutiques work on, and **R573.91 a garment better than wholesale.**

### 10.4 The controls

| | |
|---|---|
| **Price** | the stockist sells at R3,299.99, the same as online. No discounting, and no markdown without written agreement |
| **Ownership** | stock remains the brand's until sold |
| **Return** | unsold stock returns on an agreed cycle and re-enters the online channel |
| **Payment** | commission is earned on sale and settled monthly |
| **Placement** | a stockist holds a curated range, replenished against what sells |
| **Count** | capped at no more than five stockists while the online channel is being established |
| **Stock accounting** | placement stock is stock, not a sale, until sold, and sits inside the run at 8 |

### 10.5 The bound

Consignment is the lowest-risk placement available: the goods stay the brand's property and come back if they do not sell, so the exposure is **the stock placed — returnable — plus the freight to move it.** Unlike wholesale, nothing is given away on goods that never sell — and it is the answer to a buyer who asks for sale-or-return: the brand carries the stock risk only where it keeps the price (9.7).

### 10.6 The launch placement

Trading begins at the end of Tranche 2, when the first garments are placed into the two retail stores under the **existing commission terms** — no new terms are required and no store capital is committed. The two-store placement is the launch channel; the online store, built by the owner, trades alongside it.

---

"""


def main():
    text = open(PLAN_FILE, encoding="utf-8").read()
    start = text.index("## 10. CHANNELS AND PRICING")
    end = text.index("## 11. TO BE SUPPLIED")
    text = text[:start] + CHAPTER_10 + text[end:]
    open(PLAN_FILE, "w", encoding="utf-8").write(text)
    print("chapter 10 written; channels-and-pricing stub superseded")


if __name__ == "__main__":
    main()
