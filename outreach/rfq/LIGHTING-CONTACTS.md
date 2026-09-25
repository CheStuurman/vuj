# The lighting contact list — section 05 only

Every company this repo would write to about **lighting — rig, design and operator**, and no
other trade. The brief is `briefs/brief-05-lighting-rig-design-and-operator.html`: a rig of
moving-head wash and profile fixtures with a control desk and DMX distribution, a lighting
design for the runway and the room, an operator for rehearsal and show day, the runway lit from
above, and the floor-up wash on the centre wing — with the two reference renders.

Section 03 states the same two lighting requirements inside the whole runway scope, because the
stage supplier builds what the lighting hangs on. This is the lighting-only cut of them, for the
companies that quote lighting and nothing else.

Generated from `directory.py` by `build-briefs.py` — do not edit it here, edit the directory.
This is who to write to. Who was looked at and ruled out, and why, is under "Section 05 —
lighting" in `SOURCING.md`; the screen's raw rows are in `LIGHTING-SCREEN.md`.

The cold search swept 19 domains for this section and one company survived it.

**5 companies — 2 sendable, 3 already holding the scope.**

| Company | Contact | Email | Status | City | Note |
|---|---|---|---|---|---|
| Resonance Studios | — | `info@resonancestudios.co.za` | contacted | unconfirmed | Cape Town event lighting and AV — ALREADY BRIEFED in the 13 Sep campaign, found in Brevo only. Do not mail |
| CCPP | Production | `hendi.s@ccppgroup.com` | contacted | unconfirmed | whole scope |
| Gearhouse Cape Town | — | `ctn@gearhouse.co.za` | contacted | Cape Town | lighting |
| The Film Warehouse | Colin | `colin@thefilmwarehouse.co.za` | ready | Maitland, Cape Town | lighting and grip |
| Golden Circle | — | `info@goldencircle.co.za` | ready | Cape Town | Cape Town — Golden Circle Events, a technical music production company. Its own site lists **Lighting Design** among its services, with AV and stage technicians on the crew, and stocks intelligent moving head spots and washes, scanners, LED and lasers as well as generic fixtures — LED par cans and profiles, smoke machines and hazers. 021 448 2848 (Cape Town dialling code). Cited work includes a Rocking the Daisies main stage, a Design Indaba afterparty, fashion shows and product launches. Screened 25 Sep through the lighting gate of screen-candidates.mjs: 21 lighting words on its own pages, and Brevo has never mailed it — see LIGHTING-SCREEN.md |

Statuses are the directory's own: `ready` is sendable, `contacted` has already had a brief and
is skipped, and `candidate` is a real company with no quotable address yet, never mailed.

## Sending it

```
node outreach/rfq/reconcile-brevo.mjs --all     # must come back clean before any send
node outreach/rfq/send-rfq.mjs --section=05     # dry run: what would go, and to whom
node outreach/rfq/send-rfq.mjs --section=05 --send --confirm-send --confirm-supplier-send
```

Only `ready` rows are mailed, and every address is checked against Brevo first, because a brief
sent from anywhere else is invisible to the send logs here. That check is what built this list,
and it is what caught two Cape Town companies already briefed in campaigns that exist only in
Brevo — both are recorded in `directory.py` under `CONTACTED_OUTSIDE`, and neither may be mailed.

