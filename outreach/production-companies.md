# VÚJ — Production outreach (Wave 3)

Brief scope: **runway build + lighting + staging + stills + video.** 17-look runway collection, Cape Town.
Dates: **TBC** (no dates stated in the brief).

Email copy: `wave3-production-rfq.html` / `.txt` · Sender: `send-wave3.mjs`

## Naming convention — same as brief 1

| Field | Value | How it appears |
|---|---|---|
| **Trading brand** | **VÚJ** | Intro: "VÚJ (FORMS CLOTHING (PTY) LTD) is presenting…" and the labelled row **Trading brand** |
| **Client of record** (legal entity) | **FORMS CLOTHING (PTY) LTD** | The bracketed name in the intro, and the labelled row **Client** |

In the email the two are named both ways: together in the intro, then separately as
**Client** and **Trading brand**, so suppliers quote and invoice the correct entity.
Both are single constants in `send-wave3.mjs` (`TRADING_NAME`, `CLIENT_NAME`).

## Event details (as stated in the brief)

| Field | Value | Constant |
|---|---|---|
| Location | Cape Town / Western Cape Winelands | `LOCATION` |
| Duration | **3 days** — set up, rehearsal, content day | `DURATION` |
| Dimensions | Not yet finalised — suppliers are asked to quote a **high estimate** | `DIMENSIONS` |
| Dates | not stated in the email (still to be confirmed) | — |

Change the venue or the day breakdown in those two constants and the HTML and plain-text
copy both update on the next run.

## Sending rules (enforced in code)

| Command | Behaviour |
|---|---|
| `node outreach/send-wave3.mjs` | **Dry run, the default.** Writes previews to `outreach/preview/`, sends nothing |
| `node outreach/send-wave3.mjs --send` | **Refused** — exits non-zero without `--confirm-send` |
| `node outreach/send-wave3.mjs --test --confirm-send` | One email, to your own address only |
| `node outreach/send-wave3.mjs --send --confirm-send` | The live send, 3 s apart, logged to `sent-wave3.jsonl` — the flag only makes it possible; your word is the permission |
| `node outreach/send-wave3.mjs --send --confirm-send --group=core` | Core 5 companies only (7 emails) |
| `node outreach/send-wave3.mjs --send --confirm-send --group=parked` | Parked 7 companies only (9 emails) |
| `node outreach/send-wave3.mjs --send --confirm-send --only=euroconnection` | Single company only |

Already-sent addresses are skipped via `sent-wave3.jsonl`, so a wave can't be double-sent.

## Send list (12) — 5 core + 7 parked

| Company | Email(s) | Set build capability | Status |
|---|---|---|---|
| Euroconnection | julie@euroconnection.co.za, film@euroconnection.co.za | Names "SFX \| Set Construction \| Art Direction" | **sent** 16 Sep 11:33 SAST |
| France Production | info@franceproduction.co.za | Names "Set Design & Props" + "Art Buying" | **sent** 16 Sep 11:33 SAST |
| Orange Films | vivian@orangefilms.co.za * | Art department; fashion stills record (H&M, Vogue Italia, GQ) | **sent** 16 Sep 11:33 SAST |
| TinToy Films | production@tintoy.tv, warren@tintoy.tv | Art dept; own studio at 83 Castle St | **sent** 16 Sep 11:33 SAST |
| Butterfly Films | hello@butterflyfilms.com | Film + stills, small agile core team | **sent** 16 Sep 11:33 SAST |

\* from the CPASA member register, not published on their own site — fall back on first contact if it bounces. ⚠ in the parked table marks the same.

## Parked — comparison quotes (7 companies / 9 emails)

| Company | Email(s) | Notes |
|---|---|---|
| Moonlighting | shayne@moonlighting.co.za, beccy@moonlighting.co.za | YSL Libre; premium service house |
| Farm Film Productions | skip@farmfilm.tv ⚠ | Orlebar Brown, M&S; thin site |
| Carbon Films | kirsten@carbonfilms.tv ⚠ | Site lists people@carbonfilms.tv as an alternative |
| Monkey Films | clare@monkeyfilms.co.za ⚠ | Site is HTTP-only, HTTPS broken; email fine |
| MR Film | info@mrfilmsa.com | B-BBEE Level 1, 100% black-owned |
| Epitome Studios | info@thisisepitome.com | Package pricing; also does post/animation |
| Delicious Films | nicci@deliciousfilms.tv, delicious@deliciousfilms.tv | Site content stops ~2024 |

Total send list: **12 companies / 16 emails.**

### Send result — 16 Sep 2026

| | |
|---|---|
| Batch 1 (core) | 11:33 SAST — 7 emails, all HTTP 201 |
| Batch 2 (parked) | 11:34–11:35 SAST — 9 emails, all HTTP 201 |
| Brevo log | **16/16 addresses show the email delivered** |
| Health | 0 hard bounces · 0 soft bounces · 0 blocked · 0 spam reports |
| Replies | none yet |

One email per company address — no duplicates, and `sent-wave3.jsonl` now holds all 16 so any
re-run skips them automatically.

## Split-scope fallback if one supplier is too expensive

- **Cape Town Film Studios** — `info@capetownfilmstudios.co.za`, +27 21 205 8400 — venue/sound stage for the runway
- **The Film Warehouse** — `regan@` / `kenny@` / `kim@` / `colin@thefilmwarehouse.co.za`, Unit 7 Prestige Park, Maitland — lighting/grip
- **AfterDark Post** — `matthys@afterdarkpost.com`, +27 82 532 8445 — edit/grade/cutdowns if video arrives unfinished

## Excluded on purpose

- **Stage 5 Films**, **Film Afrika** — long-form scripted feature/TV service companies, wrong lane for a fashion content day
- **The Setsmart** (`setsmart.co.za`) — site dead over HTTPS; not confirmed operating, so not used as a set-design supplier
- **MXFX** (`mxfx.co.za`) — physical special effects (gimbals, pyrotechnics, atmospherics), not set design/build
- **Three Elements** (`three-elements.com`) — cine system integration / tech, not set building

## Reset / confirm before sending

- **Trading brand:** VÚJ (`TRADING_NAME`) — the name used in the intro and as the trading-brand row
- **Client of record:** FORMS CLOTHING (PTY) LTD (`CLIENT_NAME`) — the entity suppliers should quote and invoice
- **Location:** Cape Town / Western Cape Winelands (`LOCATION`) — swap if the venue is fixed
- **Duration:** 3 days, set up / rehearsal / content day (`DURATION`)
- **Dimensions:** not set — suppliers instructed to quote a **high estimate** (`DIMENSIONS`)
- **BCC on all outgoing mail:** chestuurmanmoses@gmail.com (`BCC`)

All five live at the top of `send-wave3.mjs` as single constants — change them there and both the
HTML and plain-text copy pick the change up on the next run.
