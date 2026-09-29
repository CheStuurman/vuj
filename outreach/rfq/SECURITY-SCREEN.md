# Candidates for the event security job — screened 2026-09-29

Screened by `screen-candidates.mjs`: each site fetched, the evidence read off the page, then
every address it publishes asked of Brevo — because a brief already sent is invisible to our
logs if it went out in the 13 September campaign, which lives only in Brevo.

**8 viable and never mailed · 10 already contacted · 11 rejected or unreadable**

## Viable — Cape Town, security evidence, and Brevo has never mailed them

| Company | Site | Address | City | Verdict |
|---|---|---|---|---|
| Byers Security Solutions Cape Town / Gua | byerssecurity.co.za | `safety@byerssecurity.co.za` | Cape Town |  |
| Private Security & Close Protection Joha | kmvipprotection.co.za | `info@kmvipprotection.co.za` | Cape Town |  |
| Reliable Security Services Western Cape | wolfgroup.co.za | `info@wolfgroup.co.za` | Cape Town — dialling code 021 (Cape Town) |  |
| Home - ABC Security | abcsecurity.co.za | `info@abcsecurity.co.za` | Cape Town — dialling code 021 (Cape Town) |  |
| Top Security Guard Company Cape Town / S | sassecurity.co.za | `info@sassecurity.co.za` | Cape Town |  |
| Private Security Company South Africa / | int-protectionservices.com | `admin@int-protectionservices.com` | Cape Town |  |
| lyon security cape town / Lyon Security | lyonsecurity.co.za | `control@lyonsecurity.co.za` | Cape Town — dialling code 021 (Cape Town) |  |
| SJC Security &#8211; Your Security Our P | sjcgroup.co.za | `info@sjcgroup.co.za` | Cape Town |  |

### Rows to paste into directory.py

```python
    ("14", "Byers Security Solutions Cape Town", "", "safety@byerssecurity.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("14", "Private Security & Close Protection Joha", "", "info@kmvipprotection.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("14", "Reliable Security Services Western Cape ", "", "info@wolfgroup.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("14", "Home - ABC Security", "", "info@abcsecurity.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("14", "Top Security Guard Company Cape Town", "", "info@sassecurity.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("14", "Private Security Company South Africa", "", "admin@int-protectionservices.com", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("14", "lyon security cape town", "", "control@lyonsecurity.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
    ("14", "SJC Security &#8211; Your Security Our P", "", "info@sjcgroup.co.za", "unverified",
     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),
```

## Already contacted — do not brief

| Company | Site | Address | City | Verdict |
|---|---|---|---|---|
| Nzacksi Security - Security Solutions / | nzacksisecurity.co.za | `info@nzacksisecurity.co.za` | Cape Town | info@nzacksisecurity.co.za — 1 msg 2026-09-29 |
| Evsol | evsol.co.za | `admin@evsol.co.za` | Cape Town | admin@evsol.co.za — 1 msg 2026-09-29 |
| CP Safety & Security &#8211; &#8211; Saf | cpsecurity.co.za | `info@cpsecurity.co.za` | Cape Town — dialling code 021 (Cape Town) | info@cpsecurity.co.za — 1 msg 2026-09-29 |
| Security Company in Cape Town - Pro Even | proevents-sa.co.za | `enquiries@proevents-sa.co.za` | Cape Town | enquiries@proevents-sa.co.za — 1 msg 2026-09-29 |
| Private Investigator - Private Detective | piservices.co.za | `info@piservices.co.za` | Cape Town | info@piservices.co.za — 1 msg 2026-09-29 |
| Security Consortium SA / Elite Tactical | securityconsortium.co.za | `info@securityconsortium.co.za\` | Cape Town | info@securityconsortium.co.za — 1 msg 2026-09-29 |
| Orion Event Solutions &#8211; Somerset W | orionevent.co.za | `info@orionevent.co.za` | Cape Town | info@orionevent.co.za — 1 msg 2026-09-29 |
| Security Guards in Cape Town / Actively | mtunzinigroup.com | `info@mtunzinigroup.com` | Cape Town — dialling code 021 (Cape Town) | info@mtunzinigroup.com — 1 msg 2026-09-29 |
| PACRS / Your Safety is our Top Priority | pacrs.co.za | `info@pacrs.co.za` | Cape Town | info@pacrs.co.za — 1 msg 2026-09-29 |
| Home - Phangela Group | phangelagroup.co.za | `sales@phangelagroup.co.za` | Cape Town — dialling code 021 (Cape Town) | sales@phangelagroup.co.za — 1 msg 2026-09-29 |

## Rejected, unclear or unreadable

| Company | Site | Address | City | Verdict |
|---|---|---|---|---|
| 786security.com | 786security.com | `—` | unclear |  | could not read: HTTP 500 |
| Home - Vetus Schola Security Company Wes | teamvs.co.za | `control&#64;teamvs.co.za` | Cape Town |  |
| redsecurity.co.za | redsecurity.co.za | `—` | unclear |  | could not read: TypeError |
| BSS – Be Security Smart / Cape Town Secu | besecuritysmart.co.za | `sales@besecuritysmart.co.za` | Cape Town — dialling code 021 (Cape Town) |  |
| Armed Response & Security Company Helder | securerite.co.za | `—` | Cape Town |  |
| Home / United Protection Solutions (Pty) | unitedprotection.co.za | `—` | Cape Town |  |
| Professional CCTV Installation in Cape T | vigilantcctv.co.za | `info@vigilantservices.co.za` | Cape Town |  |
| Home - Princeton Security | princeton.co.za | `—` | Cape Town — dialling code 021 (Cape Town) |  |
| Grinnell Group &#8211; The Difference | grinnellsecurity.co.za | `info@grinnell.co.za` | Cape Town |  |
| Eden Group | edensecurity.co.za | `—` | unclear |  |
| platinumvipprotection.co.za | platinumvipprotection.co.za | `—` | unclear |  | could not read: TypeError |

---

Nothing here is `ready`. A row becomes sendable only once the address is confirmed on the
company's own site **and** Brevo comes back clean for it.

City is read from the front page and, where that names no place, from the contact, about and
get-in-touch pages — a company's own city is usually on its contact page and nowhere else.
A landline dialling code is given as evidence beside `unclear` rows: it is a clue a human rules
on, not a verdict, because a Cape Town company can publish a branch number elsewhere.
