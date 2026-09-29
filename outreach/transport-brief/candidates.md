# Model transport — shuttle and transfer services

**This shortlist now serves section 09 of the RFQ pack.** On 25 Sep the job moved out of this folder:
section 09 in `plan/_briefs.py` asks for the same seventeen home pickups and seventeen home returns, and
`outreach/rfq/send-rfq.mjs` sends it with the double gate, the every-log address guard and the Brevo
reconcile this folder has no access to. `send-transport-brief.mjs` now **refuses to send** — two senders
holding one set of four addresses is how these four could have been mailed twice with two different
transport scopes. Its requirement table was folded back into section 09 on 28 Sep — the coordinator, the
seventeen pickups and seventeen returns and route planning, with the coordinator's ten responsibilities as
their own block — and 09 was then cut back to that table, those responsibilities and the pickup-address
note. The brief is titled **"Transport brief"**, calls the seventeen people **passengers**, and asks for
**three to four vehicles** for the two days. The four example routes below survive in section 09 as the
geography of where the passengers live, with the sequencing left to the operator.

**A wider Cape Town fleet sweep ran on 28 Sep 2026, and it is the list to use now.** Section 09 is a fleet
job — seventeen home pickups and seventeen returns, twice, with a coordinator — and this shortlist was
built before that was decided, which is why two of its four are single-vehicle operators. Twenty-two
domains were swept with `../rfq/screen-candidates.mjs --for=transport`; the raw screen is
`../rfq/TRANSPORT-SCREEN.md` and the rulings are in `../rfq/SOURCING.md` under "Section 09 — model
transport". Eight Cape Town operators survived with a published address and a clean Brevo history —
Shuttle Services Cape Town, Wolf Shuttles, Iconic Shuttles & Tours, Chauffeur Services Cape Town, Citi
Hopper, Cape Town Bus Hire, Hylton Ross and Tourliner — and all eight were promoted to `ready` in
`../rfq/directory.py` on 28 Sep. **The transport brief went out to all ten transport companies the same
day**, every mail a 201 logged in `../rfq/sent-rfq.jsonl`. That shortlist's two single-vehicle operators,
Howie's Transport and Cape Town
Town Chauffeur, are now held `unverified`: their addresses are verified and Brevo is clean, but neither can
answer a 3–4 vehicle job, so they go only if you want a contingency or part-route quote.

Shortlist for the **Model Transport Brief** (`transport-brief/`). The job is 17 individual home pickups and
17 drop-offs across **two operating days** (rehearsal and show) — 34 transfers,
Cape Town metro to the venue in the Winelands. Researched 18 Sep 2026, after the brief was trimmed to
pickups, dates and location only.

**Nothing has been sent — not from this folder, and not from section 09.** The four verified services are
Howie's Transport, Airport
Shuttle (ASCT), Shuttle Cape Town and Cape Town Chauffeur — each renders its own copy, greeting and
subject. The fifth is a phone call, not an email.

**Every address below was taken from the company's own site and every mail domain was checked for MX
records, so none of these can bounce on the domain.**

| # | Company | Email | Base | Fleet | Fit for 34 transfers |
|---|---|---|---|---|---|
| 1 | **Howie's Transport** (Howard Kaye) | `howie@howiestransport.co.za` | Kalk Bay | One van | **One vehicle and driver, or the contingency slot** — chauffeur drives are priced as driver + vehicle for a period of your choosing; also does driver-only hire (drives your vehicle). Sub-contracted by Disa Tours, Ulungele Tours, Capvision Tours. Cheap to try, cannot be the whole job |
| 2 | **Airport Shuttle** (ASCT) | `info@asct.co.za` (`popi@asct.co.za`) | Cape Town, est. 2002 | Own fleet, sedans to large groups | **Strongest fit.** Corporate account facilities, point-to-point transfers, **large groups and day tours**, pre-booked private (no shared rides, no other pickups), fleet "unbranded and discreet", comprehensive passenger liability cover, 24/7 central reservations +27 87 195 1050, ops/emergency +27 76 858 4876. Also in JHB and Durban, so contracts are routine |
| 3 | **Shuttle Cape Town** | `info@shuttlecapetown.co.za` | Cape Town, est. 2008 by Severo Zwartz | Sedans to **coaches — "1 to 100's passenger capacity"** | **Strong fit.** Point-to-point door-to-door "from the Seaboard to the Winelands and all suburbs between", **chauffeur and hourly hire** ("the number of hours you wish to book a car and driver for"), single group transfers, licensed and insured fleet, written confirmation and invoice per booking. Public reviews include a two-day school run — daily drop-and-fetch is normal work for them. 021 300 5297 / 083 766 8601 |
| 4 | **Cape Town Chauffeur** | `info@capetownchauffeur.co.za` | Airport Approach Rd, Matroosfontein | Sedan (5), SUV (7), **van (8)** | **Route or second-vehicle quote.** Airport transfers, **hourly and daily chauffeuring**, and **multiple drop-off locations** — "you can be dropped off anywhere in Cape Town, not just at your hotel". Small vehicles, so budget 2–3 models per trip. Discounts for multiple bookings. +27 83 700 4275 |
| 5 | **Cape Town Shuttles / CT Shuttles** | `info@capetownshuttles.com` *(unverified)* | Not stated | Not published (JS-only site) | **Lead only — do not mail.** "Premium airport transfers and day tours", +27 82 552 6161. Its own domain `ctshuttles.co.za` has **no MX record**, so it is uncontactable there; the `capetownshuttles.com` address has MX but that domain serves **no website at all** (HTTPS returns nothing), so the company behind it cannot be confirmed. Phone first |

**Checked and rejected:** `minibushire.co.za` (operated by Muano Tours) is the closest *profile* match —
"staff transportation", concert and stadium shuttles, conference and event shuttles, 7–22 seaters with a
driver, quoting within 24 hours — but it is **Johannesburg and Pretoria based**, not Cape Town.
`bushire.co.za` is a directory (© 2005), not an operator, though it names Cape Town names worth chasing:
Barry's Coach Tours, iKapa Tours & Travel, Rumadili Transport Specialists (luxury minibuses and Sprinters),
Snappy Coach Hire (19/20-seater Sprinters) — **none publish a usable email**, so they need a phone call.
Also dropped: three domains (`capetownshuttle.co.za`, `capetowntransfers.co.za`, `airportshuttle…`) that
share an SEO operator's address `contact@ytcvn.com`, plus parked pages (`elitetransfers.co.za`,
`shuttleco.co.za`, `stafftransport.co.za` uses theme placeholder numbers) — a wrong address wastes a
recipient slot and looks careless.

**The decision this list does not make for you is now the operator's to make.** The brief was cut on 18 Sep
to pickups, dates and location, with the route guidance restored later the same day — four example routes, but
**no manager or driver/vehicle line items to price**, and no instruction on how to plan the routes. So there is
nothing in it that a single-vehicle operator has to disqualify itself against, and nothing that tells a fleet
what it already knows. #1 and #4 can bid for what they can cover; #2 and #3 can bid for the whole job.

**The copy in this folder was never brought to that trim.** `transport-brief.txt` / `.html` still carry the
manager line, the driver and vehicle counts, the contingency recommendation and the ten duties — 27 rows in
five sections — and its venue fill wrote **`De Arend Estate`** until 25 Sep, when it was changed to
`venue to be confirmed`. Section 09 is the ask now, so it is left as it stands rather than rebuilt; what it
says is recorded in `../runway-suppliers.md` under "Separate transport brief".
