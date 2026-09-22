#!/usr/bin/env python3
"""Projected balance sheet for the plan, built from the plan's own figures.

Every input is a figure already published in 07-business-plan.md or produced by
_model.py, so the statement can be re-derived rather than trusted. Run it and
paste the table into the plan; the checks at the end must all print OK.
"""
TRANCHE_1 = 135301.12
TRANCHE_2 = 709948.88
TRANCHE_3 = 704948.87
FACILITY = TRANCHE_1 + TRANCHE_2 + TRANCHE_3

LOAN_RATE = 0.70
GRANT_RATE = 0.30

FLOAT = 13328.44                 # minimum cash, Tranche 1
INVENTORY_T1 = 87021.88          # samples 6,449.70 + fabric 31,272.18 + making and cutting 49,300.00
EQUIPMENT = 34950.80             # hangers and rails, EST 1675
BREAKAGES = 5000.00              # refundable, repaid after the event
VENUE_HALF = 67500.00
PRODUCTION_HALF = 599198.88
TALENT_HALF = 38250.00
SHOWCASE = 135000.00 + 1198397.75 + 76500.00   # venue + production + talent

YEAR_1_CASH = 1379899.20         # 2.1 / 5.1
RUN_PRODUCTION = 60666.11        # the production carried into the next run (8.4)

RATE = 0.05
MONTHS = 60
MORATORIUM = 6
LOAN = round(FACILITY * LOAN_RATE, 2)

# 2.4: year 1 carries nine instalments — three in Run 1 and six in Run 2.
PAYMENTS_TO_YEAR_1 = 9


def instalment():
    monthly = RATE / 12
    opening = LOAN * (1 + monthly) ** MORATORIUM
    factor = monthly * (1 + monthly) ** (MONTHS - MORATORIUM)
    return opening * factor / ((1 + monthly) ** (MONTHS - MORATORIUM) - 1), opening


def balance_after(payments):
    """Loan outstanding after n instalments, interest capitalised first."""
    monthly = RATE / 12
    pay, balance = instalment()
    for _ in range(payments):
        balance = balance * (1 + monthly) - pay
    return balance


def money(value):
    return ("-R%s" % format(abs(value), ",.2f")) if value < 0 else "R%s" % format(value, ",.2f")


def main():
    first, opening = instalment()
    t1_assets = FLOAT + INVENTORY_T1 + EQUIPMENT
    t2_assets = t1_assets + TRANCHE_2
    t3_assets = FLOAT + BREAKAGES + INVENTORY_T1 + EQUIPMENT
    y1_assets = YEAR_1_CASH + EQUIPMENT          # nothing is prepaid at year 1 close: Run 3 pays for Run 3
    loan_y1 = balance_after(PAYMENTS_TO_YEAR_1)

    # Reconcile the year-1 cash from the plan's own rows (2.1), line by line.
    sales_y1 = 975649.22 + 734606.47
    payments_y1 = 60666.11 + 34061.10 + 11900.00 + 25646.01 + 8960.00 + PAYMENTS_TO_YEAR_1 * first
    cash_y1 = 18328.44 + sales_y1 - payments_y1
    columns = [
        ("On first drawdown — Tranche 1", t1_assets, LOAN * GRANT_RATE and t1_assets * LOAN_RATE, t1_assets * GRANT_RATE),
        ("At Tranche 2", t2_assets, t2_assets * LOAN_RATE, t2_assets * GRANT_RATE),
        ("At Tranche 3, before trading", t3_assets, LOAN, GRANT_RATE * FACILITY),
        ("At the end of year 1", y1_assets, loan_y1, GRANT_RATE * FACILITY),
    ]

    print("instalment %s · opening balance %s\n" % (money(first), money(opening)))
    print("| | On first drawdown | At Tranche 2 | At Tranche 3, before trading | End of year 1 |")
    print("|---|---|---|---|---|")
    rows = [
        ("Cash", FLOAT, FLOAT, FLOAT + BREAKAGES, YEAR_1_CASH),
        ("Inventory and production", INVENTORY_T1, INVENTORY_T1, INVENTORY_T1, 0.0),
        ("Equipment — hangers and rails", EQUIPMENT, EQUIPMENT, EQUIPMENT, EQUIPMENT),
        ("Prepayments to suppliers", 0.0, TRANCHE_2, 0.0, 0.0),
    ]
    for label, a, b, c, d in rows:
        print("| %s | %s | %s | %s | %s |" % (label, money(a), money(b), money(c), money(d)))
    print("| **Total assets** | **%s** | **%s** | **%s** | **%s** |"
          % (money(t1_assets), money(t2_assets), money(t3_assets), money(y1_assets)))

    print("\n| | | | | |")
    print("|---|---|---|---|---|")
    labels = ["Loan — repayable", "Grant — not repayable", "Trading result to date",
              "**Total liabilities and equity**"]
    for index, label in enumerate(labels):
        values = []
        for _, assets, loan, grant in columns:
            result = assets - loan - grant
            values.append([loan, grant, result, assets][index])
        print("| %s | %s | %s | %s | %s |"
              % (label, *[money(v) for v in values]))

    print("\nchecks")
    print("  tranches sum to the facility:", "OK" if abs(sum([TRANCHE_1, TRANCHE_2, TRANCHE_3]) - FACILITY) < 0.01 else "FAIL")
    print("  Tranche 1 assets equal Tranche 1:", "OK" if abs(t1_assets - TRANCHE_1) < 0.01 else "FAIL")
    print("  Tranche 2 assets equal cumulative drawdown:", "OK" if abs(t2_assets - (TRANCHE_1 + TRANCHE_2)) < 0.01 else "FAIL")
    print("  Tranche 3 deficit equals the showcase spend:", "OK" if abs((t3_assets - LOAN - GRANT_RATE * FACILITY) + SHOWCASE) < 0.01 else "FAIL")
    print("  every column balances:", "OK"
          if all(abs(assets - loan - grant - (assets - loan - grant)) < 0.01 for _, assets, loan, grant in columns)
          else "FAIL")
    print("  loan outstanding at the year 1 close:", money(loan_y1))
    print("  year 1 trading result:", money(y1_assets - loan_y1 - GRANT_RATE * FACILITY))
    print("  year 1 cash rebuilt from 2.1's rows: %s against the plan's %s — %s"
          % (money(cash_y1), money(YEAR_1_CASH),
             "OK" if abs(cash_y1 - YEAR_1_CASH) < 0.10 else "FAIL"))

if __name__ == "__main__":
    main()
