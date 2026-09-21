"""Apply the post-media-asset-withdrawal figures across the plan documents.

Run: python3 _apply-changes.py

Prints how many of each replacement landed, then reports leftovers that need
hand-editing (any remaining X, media-asset or double-booking wording).
"""
import pathlib
import re

PLAN = pathlib.Path("/Users/user/vuj/plan")
FILES = sorted(PLAN.glob("0[1-6]-*.md"))

PHRASES = [
    # header lines
    ("All figures at X = 0, where X is the media-asset creation day cost (see 04 — rulings and open items).",
     "Figures final: facility R1,550,198.87 with no X — the media-asset creation day is withdrawn (see 04 — rulings and open items)."),
    ("for confirmation before export · all figures at X = 0, where X is the media-asset creation day cost",
     "prepared for submission · the media-asset creation day is withdrawn, so no line carries X"),
    ("One line in the facility is not yet quantified — the media-asset creation day, carried as X — so the facility is presented as R1,550,198.87 throughout.",
     "The facility is complete and final: the media-asset creation day is withdrawn and the models are booked once, for the buyer's showcase, so every line is quantified."),
    # tranche tables
    ("Manufacturing and cutting; equipment, held in storage; first talent booking; media-asset creation day | R84,250.80 |",
     "Manufacturing and cutting; equipment, held in storage | R84,250.80 |"),
    ("· talent booking 1 R76,500.00 · media-asset creation day X · garments placed into two stores",
     " · garments placed into two stores"),
    # use of funds
    ("| Talent — two bookings | R76,500.00 |", "| Talent — one booking, the buyer's showcase | R76,500.00 |"),
    ("| Media-asset creation day | X |\n", ""),
    # 01 summary and release conditions
    ("Manufacturing and cutting, the equipment and the first talent booking are settled in Tranche 2. The second talent booking — the buyer's showcase — is booked in Tranche 3 and settled in Tranche 4.",
     "Manufacturing and cutting and the equipment are settled in Tranche 2. The models are booked once — for the buyer's showcase — booked in Tranche 3 and settled in Tranche 4."),
    ("equipment supplier confirmation (held in storage); talent contract for booking 1 signed.",
     "equipment supplier confirmation, goods held in storage."),
    ("equipment supplier confirmation, goods held in storage; talent contract for the first booking signed.",
     "equipment supplier confirmation, goods held in storage."),
    ("signed venue booking (De Arend, January 2027) and signed production agreement.",
     "signed venue booking (De Arend, January 2027), signed production agreement and the model booking for the buyer's showcase."),
    # 01 outstanding inputs
    ("- **X** — media-asset creation day: studio space and gear rental, plus any catering, transport, props, hair and makeup.\n", ""),
    # 02 closing note
    ("**Provisional.** This schedule is computed at X = 0. Each 0.7X of additional loan raises the instalment by (0.7X ÷ 1,138,689.21) × 24,187.68, and raises the capitalised interest and total interest proportionally. Regenerate when X is confirmed.",
     "**Final.** The schedule is computed on the loan of R1,085,139.21 and the facility of R1,550,198.87, with no X — the media-asset creation day is withdrawn. Re-run `plan/_model.py` if any tranche figure changes."),
    # 03 register wording
    ("talent R76,500.00 across two bookings.", "talent R76,500.00 — one booking, the buyer's showcase."),
    ("*the showcase and the first media-asset wave are the acquisition spend; the wave is created in Tranche 2 and funded from the facility.*",
     "*the buyer's showcase, including the models booked for it, is the acquisition spend; there is no separate media-asset budget.*"),
    ("| R76,500.00 — talent | R76,500.00 |", "| R76,500.00 — talent | unchanged — one booking, the buyer's showcase |"),
    ("| 25% — service against contribution | 27% |", "| 25% — service against contribution | 26% |"),
    ("| 7.6% / 23% — 8.4 carrying | 7.7% / 21% |", "| 7.6% / 23% — 8.4 carrying | 7.7% / 22% |"),
    ("| R1,464,613.58 — set-up and showcase | R1,608,370.43 + X |",
     "| R1,464,613.58 — set-up and showcase | R1,531,870.43, media-asset day withdrawn |"),
    ("Set-up and showcase | −R1,608,370.43 − X", "Set-up and showcase | −R1,531,870.43"),
    ("**Total payments** | **−R1,967,292.77 − X**", "**Total payments** | **−R1,890,792.77**"),
    ("The funding and set-up lines both carry X and net to zero within the facility.",
     "Funding of R1,550,198.87 against set-up and showcase of R1,531,870.43 leaves the R13,328.44 float and the refundable R5,000 deposit."),
    ("Basis: the opening balance falls **R18,791.27** (R1,393,453.06 → R1,384,899.26), each run block's loan service rises **R12,356.28** (R132,769.80 → R138,301.14) and the closing block **R6,178.33** (R66,384.71 → R69,150.57).",
     "Basis: the opening balance rises **R10,237.45** (R1,374,661.81 → R1,384,899.26) and each run block's loan service falls **R6,824.94** (R145,126.08 → R138,301.14), the closing block **R3,412.47** (R72,563.04 → R69,150.57)."),
    # 04 rulings and open items
    ("| R-6 | Talent is **booked twice** — the same agency and models. Booking 1 in T2 (the pre-launch media-asset creation day); booking 2 booked in T3 and settled in T4 | Talent R76,500 |",
     "| R-6 | Talent — the same agency and models — is **booked once, for the buyer's showcase**: booked in T3 and settled in T4 | Talent R76,500 |"),
    ("| R-7 | The **media-asset creation day is funded from the facility** (T2). The owner's in-kind studio route is withdrawn — too costly in hours and too slow | T2 plus **X** |",
     "| R-7 | The **media-asset creation day is withdrawn entirely** — there is no media-asset budget, no X in the facility and no studio booking | T2 reduced by R76,500 |"),
    ("| **X** | Media-asset creation day cost — studio space and gear rental, plus any catering, transport, props, hair and makeup | T2, project cost, loan (0.7X), instalment, capitalised interest |\n", ""),
    ("Studio agreement | No longer required — the in-kind media-asset route is withdrawn",
     "Studio and location hire | Not required — there is no media-asset day"),
    ("Model re-runs | Sections 2.1 and 5.1 (end-of-T2 receipts) and 3.6 (once X is known). The growth case at 7 has been re-run on the new loan service — indicative figures in 03",
     "Model re-runs | Sections 2.1 and 5.1 (end-of-T2 receipts) still to complete. The growth case at 7 has been re-run on the loan at the reduced facility — figures in 03"),
]

NUMBERS = [
    ("R1,626,698.87 + X", "R1,550,198.87"),
    ("R1,621,698.87 + X", "R1,545,198.87"),
    ("R1,626,698.87", "R1,550,198.87"),
    ("R1,621,698.87", "R1,545,198.87"),
    ("R1,138,689.21 + 0.7X", "R1,085,139.21"),
    ("R488,009.66 + 0.3X", "R465,059.66"),
    ("R1,138,689.21", "R1,085,139.21"),
    ("R488,009.66", "R465,059.66"),
    ("R160,750.80 + X", "R84,250.80"),
    ("R160,750.80", "R84,250.80"),
    ("R112,525.56 + 0.7X", "R58,975.56"),
    ("R48,225.24 + 0.3X", "R25,275.24"),
    ("R153,000.00", "R76,500.00"),
    ("R28,765.42", "R27,412.64"),
    ("R1,167,454.63", "R1,112,551.85"),
    ("R24,187.68", "R23,050.19"),
    ("R1,306,134.63", "R1,244,710.04"),
    ("R167,445.42", "R159,570.83"),
    ("R138,680.00", "R132,158.19"),
    ("1.38×", "1.45×"),
    ("27% of the R88,540.73", "26% of the R88,540.73"),
    ("35.9 months", "37.7 months"),
    ("R217,689.12", "R207,451.67"),
    ("R290,252.16", "R276,602.23"),
    ("R217,689.03", "R207,451.67"),
    ("R772,236.56", "R785,886.49"),
    ("R1,374,661.81", "R1,384,899.26"),
    ("R2,146,898.37", "R2,170,785.74"),
    ("R2,919,134.93", "R2,956,672.23"),
    ("R3,691,371.49", "R3,742,558.72"),
    ("R4,536,171.16", "R4,597,595.75"),
    ("201 · 202 · 203 · 205 · 206 · 209", "196 · 197 · 198 · 200 · 201 · 204"),
    ("203 garments", "198 garments"),
    ("209", "204"),
    ("R145,126.08", "R138,301.14"),
    ("R72,563.04", "R69,150.57"),
    ("R2,145,111.48", "R2,145,111.57"),
    ("R1,754,617.81", "R1,771,680.22"),
    ("R2,199,032.18", "R2,222,919.55"),
    ("R2,712,662.73", "R2,743,375.07"),
    ("R3,303,001.63", "R3,340,538.93"),
    ("R3,977,304.11", "R4,021,666.38"),
    ("R4,745,796.72", "R4,796,983.95"),
    ("R5,615,734.69", "R5,673,746.88"),
    ("R6,681,282.64", "R6,742,707.32"),
    ("7.9%", "7.7%"),
    ("21% of a year's loan service", "22% of a year's loan service"),
]


def apply():
    counts = {old: 0 for old, _ in NUMBERS + PHRASES}
    for path in FILES:
        text = path.read_text(encoding="utf-8")
        original = text
        for old, new in NUMBERS + PHRASES:
            hits = text.count(old)
            if hits:
                text = text.replace(old, new)
                counts[old] += hits
        if text != original:
            path.write_text(text, encoding="utf-8")
    applied = sum(counts.values())
    missing = [old for old, hits in counts.items() if hits == 0]
    print("replacements applied:", applied)
    print("patterns with no hit:", len(missing))
    for old in missing:
        print("   no hit:", old[:110].replace("\n", "\\n"))


def report():
    print("\nleftovers to hand-edit")
    found = 0
    for path in FILES:
        for number, line in enumerate(path.read_text(encoding="utf-8").split("\n"), start=1):
            if (re.search(r"(?<![\w])X(?![\w])", line) or "media-asset" in line
                    or "two bookings" in line or "booked twice" in line):
                found += 1
                print("   {}:{}: {}".format(path.name, number, line.strip()[:140]))
    print("leftover lines:", found)


if __name__ == "__main__":
    apply()
    report()
