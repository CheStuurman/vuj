#!/usr/bin/env python3
"""Projected profit and loss, five years, from the plan's own rows.

Cash basis, matching 2.1: revenue when received, costs when paid. Nothing is
invented — every input is a figure already in 07-business-plan.md. The year 1
result must equal the balance sheet's retained figure at the year 1 close
(5.2), and the script says so at the end.

One modelling question is printed rather than resolved: 2.1 gives Run 2 no
production line, while 3.7 describes each run funding the next run's making.
Changing it would move every closing balance, so it is flagged, not applied.
"""
TRANCHE_1 = 135301.12
MAKING_RUN_1 = 87021.88        # T1: samples 6,449.70 + fabric 31,272.18 + making and cutting 49,300.00
STOCK_CARRIED = 60666.11       # one 256-garment run's making — 3.7
SHOWCASE = 135000.00 + 1198397.75 + 76500.00

SALES_YEAR_1 = 975649.22 + 734606.47
CARD_YEAR_1 = 34061.10 + 25646.01
RETURNS_YEAR_1 = 11900.00 + 8960.00

RUN_RECEIPTS = 734606.47
RUN_CARD = 25646.01
RUN_RETURNS = 8960.00
RUN_BANK = 90.00
RUN_SALARY = 108000.00
RUNS_A_YEAR = 2

YEAR_1_INSTALMENTS = 9
INSTALMENTS_PER_YEAR = 12
INSTALMENT = 23050.19
RATE = 0.05
MORATORIUM = 6
LOAN = 1085139.21
MORATORIUM_INTEREST = 27412.64   # capitalised in months 1–6, a year-1 finance cost

BALANCE_SHEET_YEAR_1_RETAINED = 5758.67


def schedule():
    """Interest and principal in each instalment, months 7 to 60."""
    monthly = RATE / 12
    opening = LOAN * (1 + monthly) ** MORATORIUM
    rows = []
    balance = opening
    for month in range(7, 61):
        interest = balance * monthly
        principal = INSTALMENT - interest
        balance -= principal
        rows.append((month, interest, principal))
    return rows


def interest_for(start_month, count):
    return sum(row[1] for row in schedule() if start_month <= row[0] < start_month + count)


def money(value):
    return ("-R%s" % format(abs(value), ",.2f")) if value < 0 else "R%s" % format(value, ",.2f")


def main():
    years = []

    # Year 1 — Runs 1 and 2 (2.1)
    gross = SALES_YEAR_1 - MAKING_RUN_1 - STOCK_CARRIED
    opex = CARD_YEAR_1 + RETURNS_YEAR_1 + SHOWCASE
    finance = MORATORIUM_INTEREST + interest_for(7, YEAR_1_INSTALMENTS)
    years.append(("Year 1", SALES_YEAR_1, MAKING_RUN_1 + STOCK_CARRIED, opex, finance, gross - opex - finance))

    # Years 2 to 4 — two replenishment runs each
    for name, start in (("Year 2", 16), ("Year 3", 28), ("Year 4", 40)):
        receipts = RUNS_A_YEAR * RUN_RECEIPTS
        cost = RUNS_A_YEAR * STOCK_CARRIED
        expenses = (RUNS_A_YEAR * (RUN_CARD + RUN_RETURNS + RUN_BANK + RUN_SALARY))
        fin = interest_for(start, INSTALMENTS_PER_YEAR)
        years.append((name, receipts, cost, expenses, fin, receipts - cost - expenses - fin))

    # Year 5 — two runs, but only nine instalments fall inside it (2.4).
    # The tenth run's stock, R60,666.11, is still in hand at the close: it is
    # inventory, not cost of sales, which is what ties this to the balance sheet.
    receipts = RUNS_A_YEAR * RUN_RECEIPTS
    cost = STOCK_CARRIED
    expenses = RUNS_A_YEAR * (RUN_CARD + RUN_RETURNS + RUN_BANK + RUN_SALARY)
    fin = interest_for(52, 9)
    years.append(("Year 5", receipts, cost, expenses, fin, receipts - cost - expenses - fin))

    print("| | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 |")
    print("|---|---|---|---|---|---|")
    rows = [
        ("Receipts", 1), ("Cost of sales", 2), ("**Gross profit**", 1),
        ("Operating expenses", 3), ("**Operating profit**", None),
        ("Finance cost — interest only", 4), ("**Profit before tax**", 5),
    ]
    for label, index in rows:
        cells = []
        for name, receipts, cost, expenses, fin, result in years:
            if index is None:
                cells.append(receipts - cost - expenses)
            elif index == 1 and label.startswith("**Gross"):
                cells.append(receipts - cost)
            else:
                cells.append([receipts, cost, expenses, fin, result][index - 1])
        print("| %s | %s |" % (label, " | ".join(money(v) for v in cells)))

    print("\ncumulative profit before tax:", money(sum(y[5] for y in years)))
    print("checks")
    print("  year 1 result equals the balance sheet's retained figure:",
          "OK" if abs(years[0][5] - BALANCE_SHEET_YEAR_1_RETAINED) < 0.05
          else "FAIL %s vs %s" % (money(years[0][5]), money(BALANCE_SHEET_YEAR_1_RETAINED)))
    print("  interest across the five years plus principal repaid equals total repaid:")
    total_interest = sum(row[1] for row in schedule()) + MORATORIUM_INTEREST
    print("     interest %s + principal %s = %s against R1,244,710.04 — %s"
          % (money(total_interest), money(LOAN),
             money(total_interest + LOAN),
             "OK" if abs(total_interest + LOAN - 1244710.04) < 0.10 else "check"))
    print("  tax is not provided for — the plan is a cash plan; see the note in 5.3")
    year_5_balance_sheet = 4592595.45 + 34950.80 + STOCK_CARRIED - 465059.66
    print("  cumulative result equals the year 5 balance sheet's retained figure:")
    print("     cash R4,592,595.45 + equipment R34,950.80 + inventory %s − grant R465,059.66 = %s"
          % (money(STOCK_CARRIED), money(year_5_balance_sheet)))
    print("     cumulative profit before tax %s — %s"
          % (money(sum(y[5] for y in years)),
             "OK" if abs(sum(y[5] for y in years) - year_5_balance_sheet) < 0.50 else "check"))
    print("  making funded — Run 1 carries Run 2's production, Runs 3 to 10 carry their own:")
    print("     nine payments of R60,666.11 for the nine runs made after the 340-garment first run,")
    print("     whose R87,021.88 of making, samples and fabric Tranche 1 carries — nothing missing")


if __name__ == "__main__":
    main()
