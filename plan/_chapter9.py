"""Write chapter 9 (wholesale) in the document's own structure, and fold the store placement into 10.4."""
PLAN_FILE = "/Users/user/vuj/plan/07-business-plan.md"

CHAPTER_9 = """## 9. WHOLESALE

Wholesale is excluded from every figure in sections 1–8: the base case assumes retail only, and no part of the repayment depends on it.

### 9.1 The trade price is standard; the RRP is locked

| | Rand | Multiple |
|---|---|---|
| Cost of goods | R236.98 | — |
| **Trade price** | **R1,434.78** | **6.05× the goods** |
| **RRP — the selling price, excluding VAT** | **R2,869.56** | 2.00× the trade price |
| **RRP — the selling price, including VAT** | **R3,299.99** | 2.30× the trade price · 13.9× the goods |
| **Buyer's gross profit a garment** | **R1,434.78** | **50.0% of their ex-VAT sale** |

### 9.2 The unit economics

| | |
|---|---|
| Wholesale price — half the ex-VAT retail price | R1,434.78 |
| less cost of goods | −R236.98 |
| **Contribution a garment** | **R1,197.80** |

No card fee — trade accounts settle by EFT — and freight is on the buyer's account.

### 9.3 The terms

| | |
|---|---|
| Minimum account | 20 garments |
| Minimum a style | 5 — the size run, so every size is offered |
| Payment | 50% at order, balance before dispatch |
| Freight | on the buyer's account |
| Price | the RRP, with no discounting and no online selling below it without written agreement |

**Firm sale.** The buyer owns the stock on delivery; unsold goods are not returnable for cash, but may be exchanged for other styles within 60 days. Faulty or incorrectly supplied goods remain the brand's liability, and risk passes to the buyer on dispatch.

### 9.4 Deposits

Orders are produced against deposits, on the same discipline 3.7 applies at retail: nothing is manufactured before it is paid for. Stated per garment, so it holds at any order size:

| | |
|---|---|
| **Deposit** | **non-refundable** |
| Deposit a garment — 50% of R1,434.78 | R717.39 |
| Goods a garment | R236.98 |
| **Deposit covers the goods** | **3.03×** |
| Balance on dispatch | R717.39 |

### 9.5 The bound

The exposure is a cancelled order after deposit — and **the deposit alone, R717.39 a garment, covers the R236.98 cost of goods three times over.** An order cancelled before deposit costs nothing, because no production is placed without one.

| Wholesale garments | Contribution | Against the loan |
|---|---|---|
| 20 — the minimum account | R23,956.00 | 2.2% |
| 100 | R119,780.00 | 11.0% |

### 9.6 How it competes

Chain retail runs between R200 and R600 a garment — around this collection's R236.98 cost of goods, and far below its R2,869.56 selling price. The brand cannot compete at those prices and does not try. What it sells instead: local manufacture, a complete size curve, runs small enough to stay scarce, and the ability to top up a style mid-season where imported ranges are fixed by season-long lead times.

### 9.7 Two doors, one price

An account that will not commit at wholesale can take the collection on commission (10):

| | Buyer pays | Buyer's gross profit a garment, net of VAT | Buyer's risk |
|---|---|---|---|
| Wholesale | R1,434.78 | R1,434.78 | carries the stock |
| Commission at 30% | nothing | R2,008.69 — R2,309.99 including VAT | none |

**Commission is the entry; wholesale is the conversion.** The two offers differ in one dimension only — who carries the stock — and that dimension has a price. The brand receives R860.87 a garment on commission, R990.00 including VAT, against R1,434.78 at wholesale.

| | The stockist keeps a garment, net of VAT | Who carries the stock |
|---|---|---|
| Wholesale at R1,434.78 | R1,434.78 | the stockist |
| Commission at 30% | R2,008.69 | the brand |
| **The difference** | **R573.91** | **the price of the stock risk** |

Sale-or-return is not offered.

---

"""

CHAPTER_10 = """## 10. CHANNELS AND PRICING

Sections 10.1 to 10.3 are unchanged in substance. One sentence is added at 10.4 to name the two stores carrying the placement and to cross-reference 9.7: **commission is the entry, wholesale is the conversion — two doors, one price.**

### 10.4 Store placement

Trading begins at the end of Tranche 2, when the first garments are placed into the two retail stores under the **existing commission terms** — no new terms are required and no store capital is committed. The two-store placement is the launch channel; the online store, built by the owner, trades alongside it.

---

"""


def main():
    text = open(PLAN_FILE, encoding="utf-8").read()
    start = text.index("## 9. STORE PLACEMENT")
    end = text.index("## 11. TO BE SUPPLIED")
    text = text[:start] + CHAPTER_9 + CHAPTER_10 + text[end:]
    open(PLAN_FILE, "w", encoding="utf-8").write(text)
    print("chapter 9 written; store placement folded into 10.4")


if __name__ == "__main__":
    main()
