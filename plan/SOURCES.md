# FORMS CLOTHING — sources of the figures

_Every figure in the business plan traces to one of these documents. Compiled 22 September 2026._

## The plan

| | | |
|---|---|---|
| Loan and repayment schedule | 5% fixed, 60 months, six-month capitalised moratorium | recomputed from `plan/_model.py` |
| Tranche structure | manufacturing and equipment in Tranche 1 | Vuj Pattern-to-Rail agreement; EST 1675 |
| Showcase production — **R1,198,397.75** | supplier costs R947,350.00 · production fee R94,735.00 · VAT R156,312.75 | **Delicious Films** (EZ Trade 678 cc), quote version 1, 21 September 2026 |
| Venue — **R140,000.00** | R135,000.00 rental plus refundable R5,000.00 breakages; no booking deposit | **De Arend**, QUOTATION #022, issued 21 September 2026 |
| Equipment — **R34,950.80** | 12 clothes rails, 6 mobile change rooms, 80 hangers; R30,392.00 + R4,558.80 VAT | **Delicious Display**, EST 1675, 21 September 2026 |
| Talent — **R76,500.00** | R4,500 a model at 17 models: R3,000 show fee + R1,500 rehearsal | **The Circle Model Management**, 18 September 2026 |
| Manufacturing and cutting — **R49,300.00** | making R120 and cutting R25 a garment, 340 garments: R40,800.00 + R8,500.00 | **Vuj Pattern-to-Rail supplier manufacturing agreement**, 17 September 2026, with its signed terms of 21 September 2026 |
| Samples — **R6,449.70** | sample sets | Vuj Pattern-to-Rail agreement |
| Fabric, trims and labels | fabric at R91.977 a garment | **SK Textiles** fabric quote, 11 September 2026 |
| Talent booking deposit | 50% assumed — **to confirm**, the Circle quotation states no deposit terms | negotiation with the agency |
| Retail placement | two stores on existing commission terms | signed **NOI Collective** in-store residency agreement; the **KITSUNE letter of intent** of 14 August 2025 — non-binding, consignment, commission left to be agreed (40% shown in the letter as an example) |
| VAT | about R178,480 of input VAT inside the facility, not claimed anywhere | supplier tax invoices still to be obtained — the equipment quote is not a tax invoice |

## Particulars supplied

| | |
|---|---|
| P1 | Annual Returns |
| P2 | Statement of assets and liabilities, 3 October 2025 — **older than three months** |
| P3 | B-BBEE certificate, 28 August 2026 |
| P4 | Bank confirmation letter, 1 September 2026 |
| P5 | Certified identity document — director |
| P6 | Consent for credit, FICA and world check, 11 September 2026 |
| P7 | Personal bank statement — encrypted PDF |
| P8 | Proof of residence, 10 September 2026 |
| P9 | SEDFA client self-declaration, 11 September 2026 |
| P10 | SEDFA shareholding and beneficial ownership declaration, 28 July 2025 — **older than three months** |
| P11 | Curriculum vitae — Che Torrez Stuurman-Moses. Reformatted from the June 2026 original and regenerated from `plan/CV.md`, so the brand is named Vúj throughout. The original Pages CV is held on file |

## How the quotes were checked

`plan/_read_quotes.py` extracts the text of every quotation (pypdf installed into `/tmp`, nothing system-wide) and prints the rand amounts and deposit wording it finds. Run it again after any quotation is reissued. The figures above are what that extraction returns, not what the plan asserts.
