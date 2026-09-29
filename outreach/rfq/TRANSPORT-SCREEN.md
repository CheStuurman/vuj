# Candidates for the model transport job — screened 2026-09-28

Screened by `screen-candidates.mjs --for=transport`: each site fetched, the evidence read off
the page, then every address it publishes asked of Brevo — because a brief already sent is
invisible to our logs if it went out in the 13 September campaign, which lives only in Brevo.

**The sweep ran in three passes** (8 + 7 + 7 domains). One pass over all 22 domains ran past the
command window and was killed before it could write its report, which is a limit of the harness
and not of the screen. The three raw reports are concatenated here unchanged.

**10 viable and never mailed · 0 already contacted · 12 rejected or unreadable**

## Viable — Cape Town, fleet evidence, and Brevo has never mailed them

| Company | Site | Address | City | Verdict |
|---|---|---|---|---|
| Home - Cape Town Bus Hire | capetown-bushire.co.za | `info@capetown-bushire.co.za` | Cape Town | never mailed in Brevo |
| Bus Hire Cape Town / Premium Luxury Coac | bushirecapetown.co.za | `info@bushirecapetown.co.za` | Cape Town | never mailed in Brevo |
| Tourliner / Luxury Coaches / Bus Hire / | tourliner.co.za | `bookings@tourliner.co.za` | Cape Town | never mailed in Brevo |
| Shuttle Services Cape Town / Reliable Pr | shuttleservicescapetown.com | `shuttleservicesct@gmail.com` | Cape Town | never mailed in Brevo |
| Cape Town Shuttles & Private Transfers / | wolfshuttles.co.za | `bookings@wolfshuttles.co.za` | Cape Town | never mailed in Brevo |
| Way 2 Go Shuttle Services & Tours, Cape | way2gotours.co.za | `info@website.com` | Cape Town | never mailed in Brevo |
| Citi Hopper: Safe & Comfortable Transpor | citihopper.co.za | `bookings@citihopper.co.za` | Cape Town | never mailed in Brevo |
| Chauffeur Services Cape Town / Luxury Ca | chauffeurservicescapetown.com | `chauffeurservicecapetown@gmail.com` | Cape Town | never mailed in Brevo |
| Home - Iconic Shuttle Cape Town | iconicshuttlescapetown.co.za | `bookings@iconicshuttlescapetown.co.za` | Cape Town | never mailed in Brevo |
| Salfreds / | salfreds.co.za | `info@localhost` | Cape Town — dialling code 021 (Cape Town) | never mailed in Brevo |

### Rows to paste into directory.py

The block below is the screen's own output, and it is **not** what `directory.py` now holds.
Two of its rows are not rows at all: `way2gotours.co.za` publishes the template's `info@website.com`
and `salfreds.co.za` publishes `info@localhost`, so neither is a usable address however clean the
verdict column looks. For Wolf Shuttles it prints the first address it met rather than the booking
address the company asks for. The nine rows in the directory are the corrected ones —
`bookings@wolfshuttles.co.za` among them — and `SOURCING.md` records the two rulings.

```python
    ("09", "Home - Cape Town Bus Hire", "", "info@capetown-bushire.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("09", "Bus Hire Cape Town", "", "info@bushirecapetown.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("09", "Tourliner", "", "bookings@tourliner.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("09", "Shuttle Services Cape Town", "", "shuttleservicesct@gmail.com", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("09", "Cape Town Shuttles & Private Transfers", "", "info@wolfshuttles.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("09", "Way 2 Go Shuttle Services & Tours, Cape ", "", "info@website.com", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("09", "Citi Hopper: Safe & Comfortable Transpor", "", "bookings@citihopper.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("09", "Chauffeur Services Cape Town", "", "chauffeurservicecapetown@gmail.com", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("09", "Home - Iconic Shuttle Cape Town", "", "bookings@iconicshuttlescapetown.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("09", "Salfreds", "", "info@localhost", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
```

## Already contacted — do not brief

| Company | Site | Address | City | Verdict |
|---|---|---|---|---|
| — | — | — | — | none |

## Rejected, unclear or unreadable

| Company | Site | Address | City | Verdict |
|---|---|---|---|---|
| Cape Town Shuttle Services / Airport Tra | capetownshuttleservices.co.za | `—` | Cape Town | never mailed in Brevo |
| Transport And travel Company in Cape Tow | capetownshuttles.co.za | `%20info@capetowngroup.co.za` | Cape Town | never mailed in Brevo |
| Cape Town Shuttle | capetownshuttle.co.za | `info@capetownshuttle.co.za` | Cape Town | never mailed in Brevo |
| capetowncoachhire.com | capetowncoachhire.com | `—` | unclear |  | could not read: TypeError |
| Coach Hire in Cape Town, tours and chart | capetown-coach-hire.com | `—` | Cape Town | never mailed in Brevo |
| Elwierda Tours/Buses: Premier Coach Char | elwierda.co.za | `—` | Cape Town — dialling code 021 (Cape Town) | never mailed in Brevo |
| Springbok Luxury Coach Charter / Coach H | springbokatlas.co.za | `—` | Cape Town | never mailed in Brevo |
| Johannesburg Shuttle Service / Airport T | shuttleking.co.za | `info@shuttleking.co.za` | **not Cape Town** | never mailed in Brevo |
| Shuttle Services Cape Town / Private Air | supershuttles.co.za | `—` | Cape Town | never mailed in Brevo |
| Hylton Ross Exclusive Touring / About Us | hyltonross.co.za | `info@hyltonross.co.za` | Cape Town — dialling code 021, 011, 031, 015 (Cape Town, Johannesburg, Durban, Polokwane) | never mailed in Brevo |
| EZ Shuttle — Where Every Journey Begins | ezshuttle.co.za | `—` | unclear | never mailed in Brevo |
| minibushirecapetown.com | minibushirecapetown.com | `—` | unclear |  | could not read: HTTP 200 |

---

Nothing here is `ready`. A row becomes sendable only once the address is confirmed on the
company's own site **and** Brevo comes back clean for it. Two rows below the verdict of
`VIABLE` fail that test on sight and are ruled out in `SOURCING.md`: `way2gotours.co.za`
publishes the template's own `info@website.com`, and `salfreds.co.za` publishes
`info@localhost`. The screen counts them as addresses read off the page; a human reads them
as placeholders.

