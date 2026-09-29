# Basic event security — who is left, and why not one of them has been mailed

Section 14's brief is the **basic event-security job**: officers on the entrance and backstage for the
hours of use. Eleven companies hold it, all mailed 29 Sep 2026 (see `../CONFIRMATIONS.md` for what
carries your word and what does not). This is the rest of the 29-domain sweep: **three companies
advertise that job and have never been mailed**, and every one of them is blocked on the one thing that
makes a row sendable — an address the sweep could not read. Nothing here is `ready`, nothing has been
promoted, and not one of these rows can be mailed by any sender in this repo.

## 1. Basic event security, never mailed — the three

| Company | Site | Event security in its own words | What is missing | Mail domain |
|---|---|---|---|---|
| **786 Security** | `786security.com` | Brave indexes *"event security management in Cape Town … controls access points, manages crowd behavior"* | the site answered **HTTP 500** to the screen and to a second reader, so neither a city nor an address is readable | Hostinger MX present |
| **Red Security** | `redsecurity.co.za` | Brave indexes *"event and property security to VIP protection and K9 units"* | the site is unreachable from here — TypeError to the screen, an empty body to curl — and it names no city | MX present |
| **United Protection Solutions** | `unitedprotection.co.za` | PSiRA 3266778, *"Based in Cape Town"*, services list second line *"Event Security — experienced event security officers for…"*, 35+ years | publishes **no address on any page it answers with**: a form and a phone on an 015 dialling code | — |

These are **a phone call each, not an email.** The sweep did not phone anyone, and none of the three
publishes a quoting address. Ask for one, and the row becomes sendable the day you say so — the screen
never marks a row `ready`, because an address on a page is not a promise that anyone reads that mailbox.

Two of the three were also the firms the plain query surfaced beside the eight that went out; the
third, United Protection, came from the first pass. None of them was rejected on the merits: they are in
the screen's "rejected or unreadable" bucket for one reason only — the site would not read from here.

## 2. Held beside them — no event line either

| Company | Why it is not in the list above |
|---|---|
| **Vetus Schola** (`teamvs.co.za`) | Western Cape guarding and close protection; re-swept 29 Sep and still publishes control-room lines only (`control@` / `paarlcontrol@teamvs.co.za`). No event line and no quoting address — a phone call, not a brief |

## 3. Unsent, but not this job — ruled out with the reason

So that this list cannot be read as "the sweep missed the market": every other unsent name in the
29-domain sweep has a readable address and was ruled out on what its own pages (or Brave's index of
them) say.

| Company | Site | Ruled out because |
|---|---|---|
| KM VIP Protection | `kmvipprotection.co.za` | out of town — its own title reads "Close Protection **Johannesburg**" |
| Int Protection Services | `int-protectionservices.com` | out of town — Midrand HQ; the Western Cape line is logistics, not events |
| ABC Security | `abcsecurity.co.za` | an alarm and CCTV installer in Stellenbosch; no guarding of people, no event work |
| SAS Security | `sassecurity.co.za` | access control and patrolling for commercial, retail and residential premises; claims no show work |
| Lyon Security | `lyonsecurity.co.za` | gated communities, schools, retail, transport and hospitality; nothing in its services is an event |
| Wolf Group | `wolfgroup.co.za` | Stellenbosch guarding and cleaning; every evidence word about estates and farms |
| Princeton Security | `princeton.co.za` | an armed-response control room; its only "event" strings belong to a WordPress calendar plugin |
| Be Security Smart | `besecuritysmart.co.za` | guarding, CCTV, alarms and investigations for homes and businesses |
| Secure Rite | `securerite.co.za` | "installation of CCTV & alarms" with armed response — an installer |
| Vigilant CCTV | `vigilantcctv.co.za` | CCTV and alarm installation with a guard desk for homes and estates |
| SJC Security | `sjcgroup.co.za` | a Brackenfell guarding firm with "special events" inside its guarding line — not event-first |
| Grinnell Group | `grinnellsecurity.co.za` | a facility-management group: guards, cleaners, housekeeping, hotel solutions, concierge |
| Eden Group | `edensecurity.co.za` | one sentence and no address; city unclear, nothing to write to |
| Platinum VIP Protection | `platinumvipprotection.co.za` | the wrong end of the market, and the site would not read |
| Byers — `safety@` | `byerssecurity.co.za` | not a new company: a second mailbox at a firm already briefed at its own events desk |

## How this list is built, and how to keep it true

- **The candidates:** `candidates-security.txt` — 25 domains from the first pass, 4 added by the plain
  query the same day, 29 in all.
- **The screen:** `SECURITY-SCREEN.md`, rewritable by `node outreach/rfq/screen-candidates.mjs --for=security`
  (last run: 8 viable · 10 already contacted · 11 rejected or unreadable). Re-running it overwrites that
  file, not this one.
- **The rulings:** "Section 14" in `SOURCING.md`, hand-kept: which four pass the event-first test, why
  the other seven keep the brief without being carried, and each row ruled out above.
- **Checked against the sends:** not one domain above appears in any `sent-*.jsonl` under `outreach/`
  (checked 29 Sep 2026), so nothing here has been mailed. The three held rows already sit as `candidate`
  in `directory.py`, which no sender mails; the screened rows are not in `directory.py` at all, so
  promotion is still a thing you decide, not a thing this list did.
- **If one of these is ever mailed**, this list is stale and both this file and that day's line in
  `../CONFIRMATIONS.md` must be corrected the same day.
