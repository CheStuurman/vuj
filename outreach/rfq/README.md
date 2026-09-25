# The showcase RFQ pack — state of play

Read this first. It says exactly what is built, what is not, and what is left.

## What is built

| File | What it is |
|---|---|
| `directory.py` | the supplier directory — one row per section per company. Source of `suppliers.csv` |
| `suppliers.csv` | 73 rows: who gets which section, and why a row is skipped |
| `build-briefs.py` | builds the briefs from `plan/_briefs.py` (the same content as `plan/briefs/*.md`) |
| `briefs/` | **22 briefs**, each `.html` and `.txt`, on the master shell |
| `reconcile-brevo.mjs` | reads Brevo's own send history — the only way to see mail that left no log here. Run with `--all` before any send |
| `screen-candidates.mjs` | vets newly found domains for city, staging evidence and a mailable address; writes `CANDIDATES-SCREEN.md` |
| `import-leads.py` | imports raw leads; rejects any that name a place outside Cape Town |
| `send-rfq.mjs` | one sender for every section, with the same gates as every earlier wave |
| `sent-rfq.jsonl` | the outbound log; written only when something is actually sent |

**One section has gone out.** Section 03 — stage, runway and sets — was mailed on 25 Sep 2026 to
four Cape Town suppliers: Alpine Scaffolding, Levo Staging, EPH Group and Alhambra Events. Each was
a genuine first contact (Brevo held nothing for any of them) and each is logged in `sent-rfq.jsonl`
with Brevo's own message ID. The only earlier line in that log is the one test copy to
`chestuurmanmoses@gmail.com`. **Ten addresses across seven sections are still unsent.**

## What changed in the briefs, and why

1. **No brief names a venue.** Every brief reads *"Cape Town / Western Cape Winelands — venue to
   be confirmed"*. De Arend appears nowhere — you said you may not use it, and a brief naming a
   venue you have not chosen cannot be corrected once it is in a supplier's inbox.
2. **The runway spec is the one that was actually sent and quoted against**: 12 m × 2.5 m × 0.4 m,
   closed on all sides, ramp access, three-wing divider wall, matte finish, steel chair 40–60 pax.
   `plan/briefs/brief-03` still carried the superseded draft (12 m × 3 m at 0.5 m, four stair sets);
   `build-briefs.py` overrides section 03 with the sent spec, and the build refuses to write a file
   containing the old dimensions.
3. **Sections 01 (venue) and 01a (location scout) are not built** — there is no venue brief going
   out and the scout is parked. Remove them from `SKIP` in `build-briefs.py` to bring them back.
4. The two runway renders travel in sections **03, 04, 05 and 16** only — where they show what is
   being quoted.

Every brief carries the same five asks: the price and whether it includes VAT, exactly what is
excluded, payment terms and cancellation, the date the price holds until, and turnaround.

## Not sent to suppliers — deliberately

1. **Fifteen sections have nobody left to write to**: ten name no company at all (12 producer,
   13 coordinator and dressers, 15a invitations, 15b guest list, 15c front of house, 15d PR,
   15e signage, 17 catering, 18 cleaning, 19 insurance) and five hold only already-contacted
   companies (02 power, 03 stage, 07 hair and make-up, 08 models, 14 security). Sending
   "everything" would have meant inventing company names and addresses, and mail to a guessed
   address is worse than no mail.
2. **Five addresses are named but unreadable**: The Circle, My Friend NED, BOSS and ICE (model
   agencies — their addresses are only inside annexures G1–G4) and Aidan (R126,000 verbal).
3. CCPP is one amendment behind: it holds matte and CAM 3 but **not** the usage clause, and its copy
   carries no Models line. A correction needs `--include-contacted=ccpp`, and it is an addition to
   what they already hold.

## To send

```
node outreach/rfq/send-rfq.mjs                 # dry run: previews in outreach/preview/, no mail
node outreach/rfq/send-rfq.mjs --test --confirm-send          # one copy to you only
node outreach/rfq/send-rfq.mjs --send --confirm-send --confirm-supplier-send
```

A bare `--send` is refused. Only rows whose status is `ready` are mailed — that is **seven sections,
ten addresses**: The Film Warehouse (04, 05), Audio Elite (06), Howie's Transport, Airport Shuttle
(ASCT), Shuttle Cape Town and Cape Town Chauffeur (09), Hero Creative (10), AfterDark Post (11) and
Macstyle Hire (16). Everything already contacted is skipped, from **every** log in `outreach/`, so no
supplier can be mailed twice — and `reconcile-brevo.mjs --all` catches the mail that left no log here.

Useful flags: `--section=09`, `--only=howie`, `--include-contacted=ccpp`, `--allow-unverified`.

## The reply addresses — one DNS step, then it works

Today every brief answers to `info@vujlabel.com`, so replies land in your inbox and no script can
read them. To make replies arrive as data, `reply.vujlabel.com` needs two MX records:

| Record | Type | Priority | Value |
|---|---|---|---|
| `reply.vujlabel.com` | MX | 10 | `inbound1.sendinblue.com.` |
| `reply.vujlabel.com` | MX | 20 | `inbound2.sendinblue.com.` |

Then one Brevo call registers the inbound webhook (`type: inbound`, `events:
["inboundEmailProcessed"]`, domain `reply.vujlabel.com`), and sends gain a per-supplier reply
address — `rfq-09-howie-s-transport@reply.vujlabel.com` — so attribution comes from the address and
never from parsing prose. Add it to a send with `--reply-domain=reply.vujlabel.com`.

**The sender refuses `--reply-domain` unless that domain already has MX records.** That guard exists
because a reply address that cannot receive would bounce every quote in silence — worse than no
reply address at all. DNS takes hours to propagate, so apply it first.

## The one thing to decide

Fifteen sections have nobody left to write to. Either name them, or tell me to cold-search and
propose — the briefs are already written, so a named company is the only missing piece.
