"""Write the 54-instalment repayment schedule into the plan at 3.6.

Pulls the schedule from plan/_model.py, formats it in the plan's own column
order (# | Calendar month | Business month | Run | Payment | Interest |
Capital | Balance left) and replaces the 3.6 section of 07-business-plan.md.
"""
import re

import _model

PLAN_FILE = "/Users/user/vuj/plan/07-business-plan.md"


def money(value):
    return "R{:,.2f}".format(value)


def main():
    loan, grant, opening, capitalised, instalment, rows, paid, interest = _model.build()

    lines = ["| # | Calendar month | Business month | Run | Payment | Interest | Capital | Balance left |",
             "|---|---|---|---|---|---|---|---|"]
    for k, calendar, business, run, payment, month_interest, capital, balance in rows:
        last = k == len(rows)
        lines.append("| {} | {} | {} | {} | R{:,.2f} | R{:,.2f} | R{:,.2f} | {} |".format(
            k,
            "**{}**".format(calendar) if last else calendar,
            business, run, payment, month_interest, capital,
            "R0.00" if last else money(balance)))
    lines.append("| **TOTAL** | | | | **{}** | **{}** | **{}** | |".format(
        money(paid), money(interest), money(opening)))
    table = "\n".join(lines)

    level = round(instalment, 2)
    final = round(rows[-1][4], 2)
    if final == level:
        wording = ("The instalment is level at {}. The schedule clears the balance to the rand in "
                   "calendar month 60 — the end of the term — and in business Month 57.").format(money(level))
    else:
        wording = ("The final instalment is {} {} than the level instalment, the rounding of the "
                   "schedule. The loan clears in calendar month 60 — the end of the term — and in "
                   "business Month 57.").format(money(abs(final - level)),
                                                "smaller" if final < level else "larger")

    block = (
        "### 3.6 Repayment schedule — 54 instalments\n\n"
        "Moratorium: the first six months from drawdown, R0 paid, {} of interest accrued and "
        "capitalised. **Instalments 1 to 54 fall in calendar months 7 to 60 — the full 60-month "
        "term.** The business-month column is counted from the launch, so business Month 4 is "
        "calendar month 7 and business Month 57 is calendar month 60. Balance when repayments "
        "begin: **{}**.\n\n"
        "{}\n\n"
        "Interest inside the instalments {}, plus {} capitalised over the moratorium — **total cost "
        "of the money {}.** {}\n\n"
    ).format(money(capitalised), money(opening), table, money(interest), money(capitalised),
             money(interest + capitalised), wording)

    text = open(PLAN_FILE, encoding="utf-8").read()
    start = text.index("### 3.6 Repayment schedule")
    end = re.search(r"\n### ", text[start + 10:])
    end = start + 10 + end.start() + 1
    text = text[:start] + block + text[end:]
    open(PLAN_FILE, "w", encoding="utf-8").write(text)

    print("3.6 written:", len(rows), "rows")
    print("instalment      ", money(instalment))
    print("opening balance ", money(opening))
    print("capitalised     ", money(capitalised))
    print("interest inside ", money(interest))
    print("total repaid    ", money(paid))
    print("total cost      ", money(interest + capitalised))
    print("final instalment", money(final))


if __name__ == "__main__":
    main()
