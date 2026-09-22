#!/usr/bin/env python3
"""Copy the particulars and annexures into plan/dist/ with dated, labelled names.

Run:  python3 plan/_annex.py
Sources stay untouched on the Desktop. Re-run after adding or replacing a file.
The CV at P11 is regenerated from CV.md, so it always carries the corrected brand.
"""
import pathlib
import shutil
import subprocess
import sys

SRC = pathlib.Path("/Users/user/Desktop/LATEST")
PLAN = pathlib.Path(__file__).resolve().parent
OUT = PLAN / "dist"

PARTICULARS = [
    ("Annual Returns.pdf", "particulars/P1-annual-returns.pdf"),
    ("Assets and Liabililty.pdf", "particulars/P2-statement-of-assets-and-liabilities-2025-10-03.pdf"),
    ("B-Bee.pdf", "particulars/P3-b-bbee-certificate-2026-08-28.pdf"),
    ("BANK CONFIRMATION.pdf", "particulars/P4-bank-confirmation-letter-2026-09-01.pdf"),
    ("Certified ID.pdf", "particulars/P5-certified-id-director.pdf"),
    ("CONSENT FOR CREDIT FICA AND WORLD CHECK.pdf", "particulars/P6-consent-credit-fica-and-world-check-2026-09-11.pdf"),
    ("Personal Bank Statement.pdf", "particulars/P7-personal-bank-statement.pdf"),
    ("Proof Of Residence.pdf", "particulars/P8-proof-of-residence-2026-09-10.pdf"),
    ("SEDFA CLIENT SELF DECLARATION .pdf", "particulars/P9-sedfa-client-self-declaration-2026-09-11.pdf"),
    ("SEDFA SHAREHOLDING AND BENEFICIAL OWNERSHIP DECLARATION 5% 2.pdf",
     "particulars/P10-sedfa-shareholding-and-beneficial-ownership-declaration-2025-07-28.pdf"),
]

ANNEXURES = [
    ("quotes/equipment/Forms Clothing - EST 1675.pdf",
     "annexures/B-equipment-quote-est-1675-delicious-display-2026-09-21.pdf"),
    ("quotes/Buyers Showcase/venue/De Arend Event Quotation - Che - Runway Show .pdf",
     "annexures/C1-venue-quote-de-arend-2026-09-21.pdf"),
    ("quotes/Buyers Showcase/venue/De Arend Venue Rental- 2026 .pdf",
     "annexures/C2-venue-terms-de-arend-2026.pdf"),
    ("quotes/Buyers Showcase/production/Vuj Runway Quote .pdf",
     "annexures/D-buyers-showcase-quote-vuj-runway-delicious-films-2026-09-21.pdf"),
    ("quotes/Supplier Agreements/Manufcaturer/VUJ_Pattern_To_Rail_Supplier_Manufacturing_Agreement_FINAL_PRODUCTION_COSTS_EVENLY_SPACED_CUTTER_R500.pdf",
     "annexures/E1-manufacturing-agreement-vuj-pattern-to-rail-2026-09-17.pdf"),
    ("quotes/Supplier Agreements/Manufcaturer/Term_&_Term.pdf",
     "annexures/E2-manufacturing-agreement-signed-terms-2026-09-21.pdf"),
    ("quotes/Supplier Agreements/fabric/SK TEXTILES FABRIC QUOTE.PDF",
     "annexures/E3-fabric-quote-sk-textiles-2026-09-11.pdf"),
    ("quotes/Buyers Showcase/talent/CIRCLE/The_Circle_Models_Quotation_Forms_Clothing_Vuj_Label.pdf",
     "annexures/G1-talent-quote-the-circle-model-management-2026-09-18.pdf"),
    ("quotes/Buyers Showcase/talent/BOSS/Forms_Clothing_Model_Usage_Quote.pdf",
     "annexures/G2-talent-quotation-considered-boss-2026-09-16.pdf"),
    ("quotes/Buyers Showcase/talent/ICE/Forms Clothing.pdf",
     "annexures/G3-talent-quotation-considered-ice-2026-09-17.pdf"),
    ("quotes/Buyers Showcase/talent/NED/My friend Ned.pdf",
     "annexures/G4-talent-quotation-considered-my-friend-ned-2026-09-18.pdf"),
    ("Retail Agreements/Signed NOI COLLECTIVE IN-STORE BRAND RESIDENCY AGREEMENT copy.pdf",
     "annexures/H1-retail-agreement-noi-collective-signed-2026-09-11.pdf"),
    ("Retail Agreements/Letter for FORMS.pdf",
     "annexures/H2-retail-letter-of-intent-kitsune.pdf"),
]


def main():
    copied, missing = 0, []
    for source, target in PARTICULARS + ANNEXURES:
        src = SRC / source
        if not src.exists():
            missing.append(source)
            continue
        dst = OUT / target
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        copied += 1
    print("copied %d files into %s" % (copied, OUT))
    for name in missing:
        print("MISSING:", name)

    cv = OUT / "particulars" / "P11-curriculum-vitae-che-stuurman-moses.pdf"
    cv.parent.mkdir(parents=True, exist_ok=True)
    result = subprocess.run([sys.executable, str(PLAN / "_md2pdf.py"),
                             str(PLAN / "CV.md"), str(cv)],
                            capture_output=True, text=True)
    if result.returncode == 0 and cv.exists():
        print("generated %s — %d KB" % (cv.name, cv.stat().st_size / 1024))
    else:
        print("CV PDF FAILED:", (result.stderr or result.stdout).strip()[:200])


if __name__ == "__main__":
    main()
