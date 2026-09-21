"""FORMS CLOTHING — loan schedule generator.

Usage:  python3 plan/_build-schedule.py [X]

X is the media-asset creation day cost (default 0). The script recomputes the
54-instalment repayment table in plan/02-loan-breakdown.md on the plan's own
loan terms (5% fixed, 60 months, first six months R0 with interest capitalised)
and prints the headline figures so the other X-dependent lines can be patched.
"""
import sys

X = float(sys.argv[1]) if len(sys.argv) > 1 else 0.0

GRANT_RATE = 0.30
LOAN_RATE = 0.70
BASE_FACILITY = 1626698.87          # at X = 0
BASE_PROJECT = 1621698.87           # at X = 0
REFUNDABLE_DEPOSIT = 5000.00

facility = BASE_FACILITY + X
project = BASE_PROJECT + X
grant = round(facility * GRANT_RATE, 2)
loan = round(facility * LOAN_RATE, 2)

i = 0.05 / 12
months_capitalised = 6
n = 54

capitalised_factor = (1 + i) ** months_capitalised
opening_balance = loan * capitalised_factor
capitalised_interest = opening_balance - loan
instalment = opening_balance * i / (1 - (1 + i) ** -n)

rows = []
balance = opening_balance
total_paid = 0.0
total_interest = 0.0
for k in range(1, n + 1):
    interest = balance * i
    payment = balance + interest if k == n else instalment
    capital = payment - interest
    balance = balance - capital
    calendar_month = 6 + k
    business_month = calendar_month - 3
    if k <= 3:
        run = 1
    elif k <= 9:
        run = 2
    else:
        run = 2 + (k - 9 + 5) // 6
    total_paid += payment
    total_interest += interest
    rows.append(
        "| {} | {} | {} | {} | R{:,.2f} | R{:,.2f} | R{:,.2f} | R{:,.2f} |".format(
            k, calendar_month, business_month, run, payment, interest, capital, balance
        )
    )

totals_row = "| **TOTAL** | | | | **R{:,.2f}** | **R{:,.2f}** | **R{:,.2f}** | **R0.00** |".format(
    total_paid, total_interest, opening_balance
)

path = "/Users/user/vuj/plan/02-loan-breakdown.md"
text = open(path).read()
text = text.replace("<!-- SCHEDULE_ROWS -->", "\n".join(rows))
text = text.replace("<!-- SCHEDULE_TOTALS -->", totals_row)
open(path, "w").write(text)

print("X                           ", "{:,.2f}".format(X))
print("facility                    ", "{:,.2f}".format(facility))
print("project cost                ", "{:,.2f}".format(project))
print("grant 30%                   ", "{:,.2f}".format(grant))
print("loan 70%                    ", "{:,.2f}".format(loan))
print("interest capitalised        ", "{:,.2f}".format(capitalised_interest))
print("opening balance             ", "{:,.2f}".format(opening_balance))
print("instalment                  ", "{:,.2f}".format(instalment))
print("total repaid                ", "{:,.2f}".format(total_paid))
print("total interest in instalments", "{:,.2f}".format(total_interest))
print("total cost of the money     ", "{:,.2f}".format(total_interest + capitalised_interest))
print("rows written                ", len(rows))
