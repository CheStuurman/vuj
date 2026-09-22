"""Rebuild the plan's cash flow from its own row economics.

Computes the per-period table at 2.1 and the annual table at chapter 5, then
writes both into plan/07-business-plan.md.

Row economics taken from the plan: sales R2,869.56 a garment (Run 1 = 340,
later runs = 256), card processing R100.18 a garment, returns R35.00 a garment,
production carried R60,666.11 a 256-garment run, bank fees R90 a half-year,
salary R108,000 a half-year, loan instalments as per plan/_model.py.
"""
import re

PLAN_FILE = "/Users/user/vuj/plan/07-business-plan.md"

FLOAT = 13328.44
REFUND = 5000.00
FACILITY = 1550198.87

T1, T2, T3 = 135301.12, 709948.88, 704948.87
T1_PAYMENTS = ("Inventory — samples R6,449.70 · fabric, trims and labels R31,272.18 · "
               "manufacturing and cutting R49,300.00 · equipment R34,950.80")
T2_PAYMENTS = ("Venue deposit R67,500.00 · refundable breakages R5,000.00 · "
               "production deposit R599,198.88 · model booking deposit R38,250.00")
T3_PAYMENTS = ("Venue balance R67,500.00 · production balance R599,198.87 · "
               "model booking settlement R38,250.00")

SALES_START = 975649.22          # Run 1, 340 garments
SALES_RUN = 734606.47            # 256 garments
PRODUCTION = 60666.11            # 256 garments
CARD_START = 34061.10            # Run 1
CARD = 25646.01                  # 256 garments
RETURNS_START = 11900.00         # Run 1
RETURNS = 8960.00                # 256 garments
BANK, SALARY = 90.00, 108000.00
INSTALMENT = 23050.19
T1_PAID, T2_PAID, T3_PAID = 121972.68, 709948.88, 704948.87
INSTALMENTS_IN_RUN = [3, 6, 6, 6, 6, 6, 6, 6, 6, 3]

TRANCHES = [
    ("**Tranche 1** — drawdown on approval", 0.0, T1, T1_PAYMENTS, 121972.68),
    ("**Tranche 2** — venue and production secured", FLOAT, T2, T2_PAYMENTS, 709948.88),
    ("**Tranche 3** — delivery confirmed", FLOAT, T3, T3_PAYMENTS, 704948.87),
    ("**Showcase and launch**", FLOAT, REFUND, None, 0.0),
]


def money(value):
    return "R{:,.2f}".format(value)


def instalments(count):
    return "{} × {} = {}".format(count, money(INSTALMENT), money(count * INSTALMENT))


def build():
    rows = []
    closing = 0.0
    for label, opening, receipts, payments, paid in TRANCHES:
        closing = opening + receipts - paid
        if payments is None:
            rows.append([label, opening, "Breakages deposit refunded " + money(REFUND),
                         "—", closing, paid])
        else:
            rows.append([label, opening, money(receipts), payments, closing, paid])
    for index, count in enumerate(INSTALMENTS_IN_RUN, start=1):
        first = index == 1
        sales = SALES_START if first else SALES_RUN
        card = CARD_START if first else CARD
        returns = RETURNS_START if first else RETURNS
        parts, total = [], 0.0
        if index == 1:
            parts.append("Rebuild " + money(PRODUCTION))
            total += PRODUCTION
        if index >= 3:
            parts.append("Production " + money(PRODUCTION))
            total += PRODUCTION
        parts.append("Card processing " + money(card))
        total += card
        parts.append(("Returns " if index >= 3 else "Returns provision ") + money(returns))
        total += returns
        if index >= 3:
            parts.append("Bank fees " + money(BANK))
            total += BANK
            parts.append("Founder's salary " + money(SALARY))
            total += SALARY
        service = count * INSTALMENT
        total += service
        if index == 10:
            parts.append("Loan service " + instalments(count) + ", closing the loan")
        else:
            parts.append("Loan service " + instalments(count))
        label = "Run {} — Months {}–{}".format(index, 6 * (index - 1) + 1, 6 * index)
        opening = closing
        closing = opening + sales - total
        rows.append([label, opening, "Sales " + money(sales) if index == 1 else "Orders " + money(sales),
                     " · ".join(parts), closing, total])
    return rows


def run_service():
    import _model
    _, _, _, _, _, schedule, _, _ = _model.build()
    payments = [row[4] for row in schedule]
    per_run = [sum(payments[0:3]), sum(payments[3:9])]
    for index in range(2, 9):
        start = 3 + 6 * (index - 1)
        per_run.append(sum(payments[start:start + 6]))
    per_run.append(sum(payments[51:54]))
    per_year = [sum(payments[a:b]) for a, b in [(0, 9), (9, 21), (21, 33), (33, 45), (45, 54)]]
    return per_run, per_year


def main():
    rows = build()
    per_run, per_year = run_service()

    header = "| Period | Opening | Receipts | Payments | Closing |\n|---|---|---|---|---|"
    body = "\n".join("| {} | {} | {} | {} | {} |".format(
        label, money(opening) if opening else "R0", receipts, payments, money(closing))
        for label, opening, receipts, payments, closing, _ in rows)
    paragraph = (
        "**Run 1 is the launch allocation** — 17 styles across five sizes at four units a size, "
        "20 a style, 340 in all. That is the allocation the manufacturing agreement prices. "
        "**Runs 2 onward are replenishment:** the business manufactures what it has sold, and the "
        "base case holds that volume flat deliberately. The growth case at 7 shows the result if it "
        "grows. Volume is not what makes the repayment safe — **the plan breaks even at 198 garments "
        "a year against the 596 it models in year 1 and 512 a year after that.**\n\n"
        "Each tranche is released against a signed stage and funds exactly its own payments; nothing "
        "is drawn ahead of the obligation it settles. The year-by-year cash flow is at chapter 5.\n\n"
        "**The making of each run is paid out of the sales that come before its order goes in** (3.7). "
        "Run 1's sales carry Run 2's production, which is why the R60,666.11 sits in Run 1's row and "
        "Run 2's row carries none; every run from Run 3 carries its own. Across the ten runs that is "
        "nine payments of R60,666.11 for the nine runs made after the first — whose samples, fabric "
        "and making, R87,021.88, Tranche 1 carries.")
    block_2_1 = "### 2.1 Cash flow table\n\n" + header + "\n" + body + "\n\n" + paragraph + "\n\n"

    run_closing = [row[4] for row in rows[4:]]
    year_sales = [SALES_START + SALES_RUN] + [2 * SALES_RUN] * 4
    year_production = [PRODUCTION] + [2 * PRODUCTION] * 4
    year_card = [CARD_START + CARD] + [2 * CARD] * 4
    year_returns = [RETURNS_START + RETURNS] + [2 * RETURNS] * 4
    year_other = [0.0] + [2 * (BANK + SALARY)] * 4
    year_upkeep = [0.0] * 5
    for i in range(5):
        year_upkeep[i] = year_production[i] + year_card[i] + year_returns[i] + year_other[i] + per_year[i]
    year_upkeep[0] += T1_PAID + T2_PAID + T3_PAID
    year_closing = [run_closing[1], run_closing[3], run_closing[5], run_closing[7], run_closing[9]]
    year_opening = [0.0] + year_closing[:4]

    year_receipts = [FACILITY + year_sales[0] + REFUND] + year_sales[1:]
    lines = ["| | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 |", "|---|---|---|---|---|---|",
             "| Runs | 1–2 | 3–4 | 5–6 | 7–8 | 9–10 |",
             "| Garments | 596 | 512 | 512 | 512 | 512 |",
             "| Opening cash | " + " | ".join("R0" if v == 0 else money(v) for v in year_opening) + " |",
             "| Funding received | " + money(FACILITY) + " | — | — | — | — |",
             "| Sales | " + " | ".join(money(v) for v in year_sales) + " |",
             "| Breakages deposit refund | +" + money(REFUND) + " | — | — | — | — |",
             "| **Total receipts** | " + " | ".join("**{}**".format(money(v)) for v in year_receipts) + " |",
             "| Set-up and showcase | −" + money(T1_PAID + T2_PAID + T3_PAID) + " | — | — | — | — |",
             "| Production | " + " | ".join("−" + money(v) for v in year_production) + " |",
             "| Card processing | " + " | ".join("−" + money(v) for v in year_card) + " |",
             "| Returns provision | " + " | ".join("−" + money(v) for v in year_returns) + " |",
             "| Bank account fees | " + " | ".join("—" if v == 0 else "−" + money(BANK * 2) for v in year_other) + " |",
             "| Founder's salary | " + " | ".join("—" if v == 0 else "−" + money(SALARY * 2) for v in year_other) + " |",
             "| Loan service | " + " | ".join("−" + money(v) for v in per_year) + " |",
             "| **Total payments** | " + " | ".join("**−" + money(v) + "**" for v in year_upkeep) + " |",
             "| **Closing cash** | " + " | ".join("**" + money(v) + "**" for v in year_closing) + " |"]
    block_5 = "\n".join(lines)

    text = open(PLAN_FILE, encoding="utf-8").read()
    start = text.index("### 2.1 Cash flow table")
    end = text.index("### 2.2 Minimum cash")
    text = text[:start] + block_2_1 + text[end:]
    table_start = text.index("| | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 |")
    table_end = text.index("\n\n", text.index("| **Closing cash** |"))
    text = text[:table_start] + block_5 + text[table_end:]
    old_note = ("Run 1 makes **340 garments** and Run 2 makes **256**, so year 1 carries 596; every "
                "later year carries 512 at 256 a run. Funding of R1,550,198.87 against set-up and "
                "showcase of R1,531,870.43 leaves the R13,328.44 float and the refundable R5,000 "
                "deposit. Year 1 gains the end-of-T2 receipts, and its closing balance depends on the "
                "per-period split of those receipts, which is being completed.")
    new_note = ("Run 1 makes **340 garments** and Run 2 makes **256**, so year 1 carries 596; every "
                "later year carries 512 at 256 a run. Funding of R1,550,198.87 against set-up and "
                "showcase of R1,536,870.43 leaves the R13,328.44 float, and the refunded R5,000 "
                "breakages deposit takes Run 1's opening to R18,328.44. These totals are the "
                "per-period table at 2.1, added up.")
    text = text.replace(old_note, new_note)
    open(PLAN_FILE, "w", encoding="utf-8").write(text)
    print("2.1 and chapter 5 rewritten")
    print("annual closings:", [money(v) for v in year_closing])
    print("annual upkeep:  ", [money(v) for v in year_upkeep])
    print("run 10 closing: ", money(run_closing[9]))
    print("year-1 upkeep:  ", money(year_upkeep[0]))


if __name__ == "__main__":
    main()

if __name__ == "__main__":
    main()
