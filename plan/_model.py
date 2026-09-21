"""FORMS CLOTHING — loan model, schedule generator and figure report.

Rebuilds the 54-instalment table in plan/02-loan-breakdown.md and prints every
figure that moves with the loan, on the plan's own terms: 5% fixed, 60 months,
the first six months R0 with interest capitalised.

The media-asset creation day is withdrawn and the models are booked once, for
the buyer's showcase, so the facility is now fixed:
project cost R1,545,198.87 + refundable breakages R5,000 = R1,550,198.87.
"""
import re

PROJECT = 1545198.87
REFUNDABLE = 5000.00
FACILITY = PROJECT + REFUNDABLE
GRANT_RATE, LOAN_RATE = 0.30, 0.70
ANNUAL_RATE, MORATORIUM, N = 0.05, 6, 54

# Figures the deltas are measured against (previous version of the plan).
OLD_SERVICE = [217689.12, 290252.16, 290252.16, 290252.16, 217689.03]
OLD_CLOSING = [1374661.81, 2146898.37, 2919134.93, 3691371.49, 4536171.16]
OLD_GROWTH_CLOSING = [1754617.81, 2199032.18, 2712662.73, 3303001.63,
                      3977304.11, 4745796.72, 5615734.69, 6681282.64]
OLD_RUN_SERVICE, OLD_FINAL_SERVICE = 145126.08, 72563.04
CONTRIB_MONTH, CONTRIB_GARMENT = 88540.73, 2497.40
RUN1_CONTRIB, TWO_RUNS, PRODUCTION_256 = 869022.01, 1569022.47, 60666.11
OLD_ANNUAL_SERVICE = 290252.16
OLD_BREAK_EVEN, OLD_BOTH, OLD_Y2_SURPLUS = 203, 209, 772236.56
BE_COLUMN = [201, 202, 203, 205, 206, 209]
TRANCHES = [("T1", 51050.32), ("T2", 84250.80), ("T3", 709948.88), ("T4", 704948.87)]

SCHEDULE_FILE = "/Users/user/vuj/plan/02-loan-breakdown.md"
ROW = re.compile(r"^\| \d+ \| \d+ \| \d+ \| \d+ \|")


def money(value):
    return "R{:,.2f}".format(value)


def build():
    i = ANNUAL_RATE / 12
    loan = round(FACILITY * LOAN_RATE, 2)
    grant = round(FACILITY * GRANT_RATE, 2)
    opening = loan * (1 + i) ** MORATORIUM
    capitalised = opening - loan
    instalment = opening * i / (1 - (1 + i) ** -N)

    rows, balance, paid, interest = [], opening, 0.0, 0.0
    for k in range(1, N + 1):
        month_interest = balance * i
        payment = balance + month_interest if k == N else instalment
        capital = payment - month_interest
        balance -= capital
        calendar = MORATORIUM + k
        run = 1 if k <= 3 else 2 if k <= 9 else 2 + (k - 9 + 5) // 6
        rows.append((k, calendar, calendar - 3, run, payment, month_interest, capital, balance))
        paid += payment
        interest += month_interest
    return loan, grant, opening, capitalised, instalment, rows, paid, interest


def format_row(row):
    return "| {} | {} | {} | {} | R{:,.2f} | R{:,.2f} | R{:,.2f} | R{:,.2f} |".format(*row)


def main():
    loan, grant, opening, capitalised, instalment, rows, paid, interest = build()

    year_service = [sum(r[4] for r in rows[a:b])
                    for a, b in [(0, 9), (9, 21), (21, 33), (33, 45), (45, 54)]]
    running, closing, savings = 0.0, [], []
    for old, new in zip(OLD_SERVICE, year_service):
        saving = old - new
        savings.append(saving)
        running += saving
        closing.append(OLD_CLOSING[len(closing)] + running)

    annual_new = 12 * instalment
    shift = (OLD_ANNUAL_SERVICE - annual_new) / CONTRIB_GARMENT
    break_even, both = OLD_BREAK_EVEN - shift, OLD_BOTH - shift
    column = [c - shift for c in BE_COLUMN]
    surplus = OLD_Y2_SURPLUS + (OLD_ANNUAL_SERVICE - annual_new)

    growth, cumulative = [], savings[0]
    for index, old_closing in enumerate(OLD_GROWTH_CLOSING):
        last = index == len(OLD_GROWTH_CLOSING) - 1
        old_service = OLD_FINAL_SERVICE if last else OLD_RUN_SERVICE
        new_service = 3 * instalment if last else 6 * instalment
        cumulative += old_service - new_service
        growth.append(old_closing + cumulative)

    print("FACILITY                     ", money(FACILITY))
    print("project cost                 ", money(PROJECT))
    print("refundable deposit           ", money(REFUNDABLE))
    print("grant 30%                    ", money(grant))
    print("loan 70%                     ", money(loan))
    print("interest capitalised         ", money(capitalised))
    print("opening balance              ", money(opening))
    print("instalment                   ", money(instalment))
    print("total repaid                 ", money(paid))
    print("interest inside instalments  ", money(interest))
    print("total cost of the money      ", money(interest + capitalised))
    print("coverage, two runs           ", "{:.2f}x".format(TWO_RUNS / loan))
    print("service % of contribution    ", "{:.1f}%".format(100 * instalment / CONTRIB_MONTH))
    print("one run covers months        ", "{:.1f}".format(RUN1_CONTRIB / instalment))
    for index, (name, amount) in enumerate(TRANCHES, start=1):
        print("tranche {}  loan {:>13}  grant {:>13}".format(
            index, money(round(amount * LOAN_RATE, 2)), money(round(amount * GRANT_RATE, 2))))
    for year, value in enumerate(year_service, start=1):
        print("service year {}               ".format(year), money(value))
    for year, value in enumerate(closing, start=1):
        print("closing year {}               ".format(year), money(value))
    print("break-even                   ", "{:.1f}  ->  {}".format(break_even, round(break_even)))
    print("break-even, both legs        ", "{:.1f}  ->  {}".format(both, round(both)))
    print("break-even column            ", " - ".join(str(round(c)) for c in column))
    print("year-2 surplus               ", money(surplus))
    print("production / year surplus    ", "{:.1f}%".format(100 * PRODUCTION_256 / surplus))
    print("production / annual service  ", "{:.0f}%".format(100 * PRODUCTION_256 / annual_new))
    for run, value in enumerate(growth, start=3):
        print("growth run {} closing         ".format(run), money(value))
    print("growth above base            ", money(growth[-1] - closing[-1]))

    with open(SCHEDULE_FILE, encoding="utf-8") as handle:
        lines = handle.read().split("\n")
    start = next(n for n, line in enumerate(lines) if ROW.match(line))
    end = next(n for n, line in enumerate(lines) if line.startswith("| **TOTAL**"))
    totals = "| **TOTAL** | | | | **{}** | **{}** | **{}** | **R0.00** |".format(
        money(paid), money(interest), money(opening))
    lines[start:end + 1] = [format_row(row) for row in rows] + [totals]
    with open(SCHEDULE_FILE, "w", encoding="utf-8") as handle:
        handle.write("\n".join(lines))
    print("schedule rows written        ", len(rows))


if __name__ == "__main__":
    main()
