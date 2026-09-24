# Sourcing the empty sections — the cold search

Thirteen sections have no company. This is the worksheet for filling them, and
the record of what has already been tried so nobody repeats it.

## The three rules

**1. Cape Town only.** The showcase is in the Western Cape, so a supplier based
elsewhere is not briefed — a Johannesburg company cannot build a runway in the
Winelands without carrying the cost of coming down. The rule is enforced, not
preferred:

- `import-leads.py` **rejects** an out-of-town lead rather than flagging it, and
  marks a lead with no location as *LOCATION NOT STATED — confirm it is Cape Town
  before mailing*.
- `build-briefs.py` writes a `city` column into `suppliers.csv` from the cities
  this repo actually records, and **fails** if a company named in `directory.py`
  appears in the out-of-town list below.
- A company with no city on file is recorded as **unconfirmed**, not assumed to
  be Cape Town. 25 of the 33 named companies are unconfirmed today — that is a
  gap in the research, not a statement that they are local.

**Never add these** — checked, real, wrong city:

| Company | Why it is out |
|---|---|
| **Stageworks** | Midrand. Considered for the runway build on 16 Sep and never contacted |
| **By Word Of Mouth** | Johannesburg (Sandton). Event caterer |
| **Stage Audio Works** | Midrand. AV distributor that serves staging houses rather than hiring decks |
| **Muano Tours** (`minibushire.co.za`) | Johannesburg and Pretoria. Minibus hire, closest profile match for the model transport |
| **EXSA** | Randburg. The industry association, not a supplier |

**2. No company is contacted twice.** `build-briefs.py` reads every `sent-*.jsonl`
under `outreach/` and refuses to pass a row marked `ready` whose address is
already in one of them — it must be `contacted` instead. `send-rfq.mjs` enforces
the same rule again at send time, and `import-leads.py` applies it to incoming
leads. A company that has had a brief is not written to again, whether or not the
new brief is different.

**3. Every new address is checked against Brevo before it can be `ready`.**

```
node outreach/rfq/reconcile-brevo.mjs          # the sendable list
node outreach/rfq/reconcile-brevo.mjs --all    # every directory address
```

This exists because rule 2 has a blind spot: it reads `outreach/*.jsonl` and
nothing else, and **there is a whole campaign that exists only in Brevo** — 13 Sep
2026, subject *"VÚJ - Quotation Request: 17-Look Runway & Content Production"*.
Two rows were sitting in this pack marked `ready` that Brevo shows were already
briefed in it: **Ampere Event Technology** and **Corporate Event Staging**. Ampere
was caught first because you said so; Brevo then confirmed it and turned up the
second.

So a new lead is not sendable until this script comes back clean for it. The
13-Sep recipient list cannot be enumerated from the API — it must be asked address
by address, which is what the script does.

Note on Brevo's endpoint, learned the hard way: `GET /v3/smtp/emails` refuses an
unfiltered call, throttles with 429 if asked quickly, and its list items have **no
`event` field** — so filtering on one reports every address as never contacted.
The first version of the script did exactly that and printed a clean bill of health
that was worth nothing. It now backs off on 429, treats a failed check as
*NOT CHECKED* rather than clear, and counts messages instead of events.

## Section 03 — runway build: confirmed and then declined

**23 Sep 2026.** The runway build brief was assembled and the recipient list
checked. Every address for section 03 is already in a send log, so the dry run
selected **nothing**. The position was put as three groups:

| Group | Companies | What they hold |
|---|---|---|
| Corrected brief — protected by the rule | CCPP · Trilogy Audio · Velk Hiring · Ultra Events · Booth Exhibits | the corrected runway stage scope, 17 Sep |
| Superseded brief — 2.3 m runway, gloss finish | **Gearhouse Cape Town** · **DWR Distribution** · **In2Structures** (Linda and Otto) | the 16 Sep 14:41 wording, never corrected |
| Never contacted | none | — |

Sending the corrected brief to the middle group was the only available route,
and the repo had carried it as an open question since 16 September:

> *"Whether the four wave-5 staging suppliers also receive the correction — they
> still hold the 14:41 wording — is to be confirmed before any supplier send."*

**Decision, on instruction: leave them alone.** They have had a brief, so no
second contact, even though what they hold is superseded. The runway build is
therefore blocked on **new companies**, not on wording. Nothing has been sent.

## Section 03 — runway build: the Cape Town list, 23 Sep

Found through Brave Search and verified on each company's own site. Two of the
three were reached directly; every address below was read on the company's own
site, not from a directory.

| Company | Address | Why they fit | City |
|---|---|---|---|
| **Corporate Event Staging** | `info@eventstaging.co.za` | trading since 1999, *"stage and set construction"* alongside AV, from its own warehouse | Cape Town |
| ~~**Ampere Event Technology**~~ | `team@ampere.co.za` | founded 2009; event sets, staging structures, rigging, scenic production — *"sweeping stairs, branded back walls, decorative stage elements"* | Paarden Eiland, Cape Town. **Already briefed** — recorded on instruction 23 Sep, now `contacted` |
| **Alpine Scaffolding** | `info@alpinescaffolding.co.za` | event scaffolds and seating stands, Layher Allround, SANS 10085 compliant | Beaconvale, Cape Town and Huguenot, Paarl |

**The rule has a blind spot, and Ampere proved it.** The no-double-contact check
reads `outreach/*.jsonl` and nothing else, so a brief sent from anywhere else is
invisible to it. This project already had one such case — the 13 Sep quotation
request to Ultra Events exists only in Brevo. Anything briefed away from this repo
must be written into `CONTACTED_OUTSIDE` in `directory.py` by hand; the build then
fails if such a company is also marked `ready`.

## Candidates without a confirmed address — real, Cape Town, but no address read
on their own site, so `candidate` and never mailed: **Brand Exposed** (site will
not load — staging, podiums, trussing, scaffolding), **Events Guys** (27 Castle
Street), **Cape Sound Hire** (101 Plein Street).

**Rejected on city:** **Connection House** (10B's) — stage and truss hire, but its
own footer gives Kya Sands, Johannesburg; **MGG** — structures, staging and
fabrication, on an 011 Johannesburg number.

**Not a new prospect:** **C&S Audio** at Ndabeni publishes `info@ccppgroup.com`,
so it sits with CCPP — who already hold the whole scope. Mailing it would reach an
already-contacted client.

## The import path, since the search cannot run here

```
# 1. search in a browser, using the terms in the table below
# 2. save or paste the results into outreach/rfq/leads/ as .txt or .html
python3 outreach/rfq/import-leads.py
```

It prints rows ready to paste into `directory.py`, and applies the
no-company-contacted-twice rule to every one of them — a lead that is already in
a send log comes out flagged **do not add**. Nothing is ever emitted as `ready`:
a directory page is evidence, not proof.

## What has been tried

| Source | Result |
|---|---|
| Source | Result |
|---|---|
| **Brave Search** — `search.brave.com/search?q=…` | **works, and is the one to use.** It returns Cape Town results, local map listings with street addresses, and surfaces company contact pages. Everything below was found through it |
| DuckDuckGo, Mojeek, Ecosia, Bing | blocked or useless — bot challenge, captcha, 403, and Bing returns dictionary definitions for "stage" |
| Yellow Pages SA — `yellowpages.co.za` | returns an **empty body** (290 bytes) to this tool |
| Snupit — `snupit.co.za` | reaches, but **"your search for Stage Hire in Cape Town did not match any business listings"** |
| `eventzone.co.za` | **parked domain** — "Domain Registered", no site |
| EXSA — `exsa.co.za` | reaches, and it **does** have a member directory, but the homepage path is not `/member-directory/` or `/members/`. Its members are exhibition and stand-building suppliers, so it fits stand build more than catering, security or staffing |
| SAACI — `saaci.co.za` | reaches; no member directory published on the site |
| CPASA — `cpasa.co.za` | **unreachable** from here. It was the source for Orange Films, so you can reach it in a browser |
| By Word Of Mouth | real caterer, but **Johannesburg**, and the address is obfuscated. Rejected |
| MUA — `mua.co.za` | insurer, but executive homes, classic cars and art — **no event liability**. Rejected |
| Vetus Schola — `vetusschola.co.za` | **kept as `candidate`** — Western Cape guarding and close protection. The only published addresses are control rooms, so it is not quotable yet |
| Snupit — `snupit.co.za` | reaches, but **"your search for Stage Hire in Cape Town did not match any business listings"**. No stage or deck suppliers listed |
| Yellow Pages SA — `yellowpages.co.za` | returns an **empty body** (290 bytes) to this tool |
| `eventzone.co.za` | **parked domain** — "Domain Registered", no site |
| Stage Audio Works — `stageaudioworks.co.za` | real, but a **Midrand AV distributor/integrator** serving rental and staging houses rather than hiring decks, and its addresses are **Cloudflare-obfuscated**. Wrong business, no quotable address |

## The fastest way to fill these

Paste me **one** of these and I will build the rows from it, rather than
guessing domains:

1. **EXSA member directory** — the page the homepage links to as "Member Directory".
2. **CPASA member register** — the register that produced Orange Films. You have reached it before.
3. **SAACI members list**, if there is one behind the login.
4. A **Cape Town supplier directory**: Cape Town Tourism, or a wedding/event directory with caterers, furniture, printing and security categories.

## What each section needs

| Section | Looking for | Search terms that work in a browser |
|---|---|---|
| 12 Producer | freelance event producer / show caller | "event producer" OR "show producer" freelance Cape Town |
| 13 Coordinator and dressers | backstage coordinator, dressers | "backstage coordinator" OR "dresser" fashion show Cape Town |
| 14 Security | event security, guarding | event security company Cape Town; Vetus Schola is already a candidate |
| 15a Invitations | invitation designers, printers | invitation designer Cape Town; letterpress Cape Town |
| 15b Guest list | check-in and RSVP platforms | event registration South Africa; guest list app events |
| 15c Front of house | event staffing agencies | event staff agency Cape Town; ushers Cape Town |
| 15d PR | fashion and lifestyle PR | fashion PR agency Cape Town |
| 15e Signage | large-format printers | large format printing Cape Town; step and repeat printing |
| 16 Chairs | event furniture hire | event furniture hire Cape Town; chair hire Cape Town |
| 17 Catering | event caterers | event catering Cape Town; canape catering Cape Town |
| 18 Cleaning | event cleaning, waste | event cleaning Cape Town; waste removal events Cape Town |
| 19 Insurance | event public liability | event insurance South Africa; public liability event cover |

For each one the brief already exists in `briefs/`, so a name and an address is
all that is missing.
