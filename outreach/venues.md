# VÚJ — Venue contacts

## De Arend — preferred venue

| Field | Value |
|---|---|
| Venue | De Arend |
| Location | Zoute River / Cape Farms, Western Cape |
| Email | `info@dearend.co.za` |
| Mail gateway | Mimecast (`za-smtp-inbound-1/2.mimecast.co.za`), Outlook on the back end |
| Domain | `dearend.co.za` live (197.221.14.69) |

### Send record — venue enquiry (live send, not a test)

| Item | Value |
|---|---|
| Date sent | **2026-09-14 15:35:45 (+02:00)** |
| From | `info@vujlabel.com` |
| To | `info@dearend.co.za` |
| Subject | VÚJ — Event Enquiry, Full Production Scope & Venue Requirements: 17-Look Runway Presentation & Content Production |
| Message ID | `<202609141335.43113021488@smtp-relay.mailin.fr>` |
| Brevo tags | `venue-enquiry`, `rfq-venue-de-arend` (no `test`/`copy` tag → the real send) |
| Status | **Delivered** — Brevo reports 5/5 sends under this tag delivered, 0 hard bounces, 0 soft bounces, 0 blocked |
| Reply received | **none recorded as of 2026-09-16** |

### Copy sent to VÚJ for review

| Date | Recipient | Tags |
|---|---|---|
| 2026-09-14 15:24:59 | chestuurmanmoses@gmail.com | `…, test` |
| 2026-09-14 15:27:52 | chestuurmanmoses@gmail.com | `…, test` |
| 2026-09-14 15:54:28 | chestuurmanmoses@gmail.com | `…, copy` |
| 2026-09-16 10:18:46 | chestuurmanmoses@gmail.com | `…, copy` |

### Send record — venue hire request & Runway Scope (live send, 17 Sep)

| Item | Value |
|---|---|
| Date sent | **2026-09-17 16:52 SAST** (14:52Z) |
| From | `info@vujlabel.com` |
| To | `info@dearend.co.za` |
| BCC | `chestuurmanmoses@gmail.com` |
| Subject | VÚJ × De Arend — Venue Hire & Runway Scope |
| Message ID | `<202609171452.37928308945@smtp-relay.mailin.fr>` |
| Status | **HTTP 201** — accepted at the relay; Brevo shows 2 records (venue + the BCC copy) at 16:52:19–20 SAST |
| Brevo tags | `venue-enquiry`, `de-arenda`, `scope` (no `test` tag → the real send) |
| Sender | `outreach/venue-de-arend/send-scope-de-arend.mjs` — **double gate**, dry run by default |
| Log | `outreach/venue-de-arend/sent-scope-de-arend.jsonl` (1 line) |
| Reply received | **none yet — and the 14 Sep enquiry is still unanswered too**, so this is the second mail into silence |

**What it carried:** the **venue hire request** — the only thing quoted — plus the **Runway Scope exactly as sent to CCPP that morning**: 8 titled sections and **28 items** (stage 7, runway team 6, production team 3, **models 1**, media rehearsal 4, media show day 4, seating 1, transportation 2), both reference renders inline by CID. The seven scope tables head their first column **Item**, not "Quote item", because the venue is not being asked to quote the scope.

**Derivation:** the copy is generated from `outreach/wave5-correction.html` / `.txt` by the build step — four edits only: the 17-look opening line, the **Models** section, the **Please note** block, and the **venue hire** quote line, which reads *"Three days: setup, rehearsal and show day"*. A diff against the CCPP copy confirms nothing else differs.

**Positioning:** CCPP coordinates the production; De Arend is asked for **venue hire only**, and the scope is shared so they have the full picture. **No craft is mentioned anywhere** in this mail, and there is no availability or hold line.

### Assets — rescued from `/tmp` on 17 Sep

The three 14 Sep files were copied out of volatile `/tmp` into `outreach/venue-de-arend/`:

- `enquiry-1-2026-09-14.html` + `.txt` — the 14 Sep venue enquiry body (was `/tmp/venue-mail.html` / `.txt`)
- `enquiry-1-2026-09-14.mjs` — its sender (dry run by default, `--to=`, `--no-bcc`, sender `info@vujlabel.com`)
- The identical subject was used, so the 16 Sep copy matches what De Arend received word for word.

The 17 Sep venue mail lives alongside them as `venue-hire-scope.html` / `.txt`, with `send-scope-de-arend.mjs` as its sender and its own log. **The `/tmp` risk flagged below is closed.**
