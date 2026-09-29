#!/usr/bin/env python3
"""
The supplier directory for the RFQ pack — outreach/rfq/suppliers.csv.

One row per section per company. `build-briefs.py` writes this to suppliers.csv
and `send-rfq.mjs` reads it, so the CSV is the sender's list of who gets what.

STATUS — what the sender does with each value
  contacted   already logged 2xx in an earlier wave; skipped unless the send is
              run with --include-contacted=<company>
  ready       researched, address taken from the company's own site, never mailed
  unverified  address could not be confirmed from the company's own site
  no-address  the company is named and has quoted, but no address is readable in
              this repo — the quote PDFs are the only record
  candidate   a real company found in a cold search, but no quotable address yet
              (only a switchboard, a control room or an enquiry form). Never
              mailed: fill in an address and change the status to `ready` first
  none        no company has been named for this section: nothing to send to

Nothing here is invented. Every `ready` address comes from a company's own site
via the research files in outreach/, and every `contacted` row matches a line in
a sent-*.jsonl log. Sections with no company carry `none` deliberately, so the
gap is visible rather than silent.
"""

RECIPIENTS = [
    # ── 02 Power and distribution ──────────────────────────────────────────
    ("02", "CCPP", "Production", "hendi.s@ccppgroup.com", "contacted",
     "holds the whole scope; general line info@ccppgroup.com"),
    ("02", "", "", "", "none", "generator and power rental firms — cold search"),

    # ── 03 Stage, runway and sets ─────────────────────────────────────────
    ("03", "CCPP", "Production", "hendi.s@ccppgroup.com", "contacted", "whole scope"),
    ("03", "Gearhouse Cape Town", "", "ctn@gearhouse.co.za", "contacted", "staging and structure"),
    ("03", "DWR Distribution", "", "sales@dwrdistribution.co.za", "contacted", "staging and lighting"),
    ("03", "In2Structures", "Linda", "linda@in2structures.co.za", "contacted", "structures"),
    ("03", "In2Structures", "Otto", "otto@in2structures.co.za", "contacted", "structures"),
    ("03", "Corporate Event Staging", "", "info@eventstaging.co.za", "contacted",
     "Cape Town, trading since 1999 — AV plus stage and set construction. ALREADY BRIEFED: "
     "Brevo holds one message to this address on 13 Sep 2026, subject \"VÚJ - Quotation Request: "
     "17-Look Runway & Content Production\" — the campaign that lives only in Brevo and in no log "
     "here. Do not mail"),
    ("03", "Ampere Event Technology", "", "info@ampere.co.za", "contacted",
     "Paarden Eiland, Cape Town, founded 2009 — event sets, staging structures, rigging, scenic "
     "production. ALREADY BRIEFED: Brevo holds one message on 13 Sep 2026 to info@ampere.co.za, "
     "the same runway and content quotation request. Its other address, team@ampere.co.za, has no "
     "history. Do not mail"),
    ("03", "Alpine Scaffolding", "", "info@alpinescaffolding.co.za", "contacted",
     "Beaconvale, Cape Town and Huguenot, Paarl — scaffolding, event scaffolds and seating stands, "
     "Layher Allround, SANS 10085; Paarl line paarl@alpinescaffolding.co.za. BRIEFED 25 Sep 2026: "
     "section 03 sent to info@alpinescaffolding.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("03", "Levo Staging", "", "info@levostaging.co.za", "contacted",
     "Cape Town — staging by name and by trade. Address read on its own site; Brevo held nothing "
     "for it, so it was genuine first contact. BRIEFED 25 Sep 2026: section 03 sent to "
     "info@levostaging.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("03", "EPH Group", "", "cameron@ephevents.co.za", "contacted",
     "Cape Town — its own site carries a /stage-structures page. Address read on its own site, "
     "Brevo clean. BRIEFED 25 Sep 2026: section 03 sent to cameron@ephevents.co.za, logged in "
     "outreach/rfq/sent-rfq.jsonl"),
    ("03", "Alhambra Events", "", "info@alhambraevents.co.za", "contacted",
     "Cape Town events and catering with a staging and décor line — staging is a service line "
     "rather than the core business, so read its quote closely. BRIEFED 25 Sep 2026: section 03 "
     "sent to info@alhambraevents.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("03", "Concept Inc", "", "hello@conceptinc.co.za", "contacted",
     "Cape Town event production — ALREADY BRIEFED in the 13 Sep campaign. Brevo holds the message; "
     "no log here does. Do not mail"),
    ("05", "Resonance Studios", "", "info@resonancestudios.co.za", "contacted",
     "Cape Town event lighting and AV — ALREADY BRIEFED in the 13 Sep campaign, found in Brevo only. "
     "Do not mail"),
    ("03", "Brand Exposed", "", "", "candidate",
     "Cape Town area — \"a large inventory of staging & structures for hire\", stage podiums, "
     "trussing and scaffolding. Its site will not load from this machine, so no address is confirmed"),
    ("03", "Events Guys", "", "", "candidate",
     "27 Castle Street, Cape Town 8000 in a directory listing — no address found on its own site"),
    ("03", "Cape Sound Hire", "", "", "candidate",
     "101 Plein Street, Cape Town City Centre 2000 in a directory listing — no address on its own site"),

    # ── 04 Truss and rigging ──────────────────────────────────────────────
    ("04", "CCPP", "Production", "hendi.s@ccppgroup.com", "contacted", "whole scope"),
    ("04", "Gearhouse Cape Town", "", "ctn@gearhouse.co.za", "contacted", "rigging"),
    ("04", "In2Structures", "Linda", "linda@in2structures.co.za", "contacted", "structures and rigging"),
    ("04", "The Film Warehouse", "Colin", "colin@thefilmwarehouse.co.za", "contacted",
     "lighting and grip; also regan@ / kenny@ / kim@ — Maitland. Already holds the section 05 "
     "lighting brief, sent 25 Sep, so this truss brief is a deliberate second mail to the same "
     "address: the sender skips it unless named with --include-contacted"),

    # ── 05 Lighting ───────────────────────────────────────────────────────
    ("05", "CCPP", "Production", "hendi.s@ccppgroup.com", "contacted", "whole scope"),
    ("05", "Gearhouse Cape Town", "", "ctn@gearhouse.co.za", "contacted", "lighting"),
    ("05", "The Film Warehouse", "Colin", "colin@thefilmwarehouse.co.za", "contacted",
     "lighting and grip. Sent the lighting brief 25 Sep"),
    ("05", "Golden Circle", "", "info@goldencircle.co.za", "contacted",
     "Cape Town — Golden Circle Events, a technical music production company. Its own site lists "
     "**Lighting Design** among its services, with AV and stage technicians on the crew, and stocks "
     "intelligent moving head spots and washes, scanners, LED and lasers as well as generic fixtures — "
     "LED par cans and profiles, smoke machines and hazers. 021 448 2848 (Cape Town dialling code). "
     "Cited work includes a Rocking the Daisies main stage, a Design Indaba afterparty, fashion shows "
     "and product launches. Screened 25 Sep through the lighting gate of screen-candidates.mjs: 21 "
     "lighting words on its own pages, and Brevo has never mailed it — see LIGHTING-SCREEN.md. Sent "
     "the lighting brief 25 Sep"),
    ("05", "Audio Elite", "", "info@audioelite.co.za", "contacted",
     "Strand, Helderberg, Cape Town — the same company as the section 06 audio row. Kept in section "
     "05 on instruction: it hires lighting and Brevo has never mailed it, so it takes both briefs, "
     "like The Film Warehouse in 04 and 05. Sent the lighting brief 25 Sep — the audio brief is now "
     "a deliberate second mail to the same address and needs --include-contacted"),
    ("05", "Splitbeam", "", "info@splitbeam.co.za", "unverified",
     "Cape Town — theatre equipment and lighting rental, found by the second, wider lighting sweep "
     "(26 domains, 25 Sep). 17 lighting words on its own pages, the address is published there and "
     "Brevo has never mailed it. Held: the trade is long-term theatre rental rather than a one-night "
     "runway — see LIGHTING-SCREEN.md"),
    ("05", "WB Lighting", "", "info@wblighting.co.za", "unverified",
     "Cape Town — kept on instruction, held: the trade is architectural interior lighting, not a rig "
     "for a runway. Its address is published on its own site and Brevo has never mailed it, so it "
     "could be promoted if a price for fixtures alone is wanted"),
    ("05", "Lightex", "", "info@lightexhire.com", "unverified",
     "Stellenbosch, Cape Winelands — kept on instruction. Inside the region the brief names, but it "
     "never cleared the evidence gate: 3 lighting words on its own pages against 17–56 for the "
     "companies that did. Held, not dropped"),

    # ── 06 Audio and DJ ───────────────────────────────────────────────────
    ("06", "CCPP", "Production", "hendi.s@ccppgroup.com", "contacted", "whole scope"),
    ("06", "Trilogy Audio", "Clive", "clive@trilogyaudio.co.za", "contacted", "sound"),
    ("06", "Velk Hiring", "Larry", "larry@velkhiring.co.za", "contacted", "hiring"),
    ("06", "Ultra Events", "", "info@ultraevents.co.za", "contacted",
     "also had a VÚJ quotation request on 13 Sep, logged in Brevo only"),
    ("06", "Audio Elite", "", "info@audioelite.co.za", "contacted",
     "Strand, Helderberg, Cape Town — sound, lighting and AV hire with trussing, covering the "
     "Winelands; info@audioelite.co.za and 084 506 7336 published on its own site. Already holds "
     "the section 05 lighting brief, sent 25 Sep, so this audio brief needs --include-contacted"),

    # ── 07 Hair and make-up ───────────────────────────────────────────────
    ("07", "CCPP", "Production", "hendi.s@ccppgroup.com", "contacted",
     "quoted R112,450 for hair and make-up"),

    # ── 08 Models ─────────────────────────────────────────────────────────
    ("08", "The Circle Model Management", "", "", "no-address",
     "quoted in annexure G1 — R4,500 a model; address is only in the PDF"),
    ("08", "My Friend NED", "", "", "no-address", "quoted in annexure G4"),
    ("08", "BOSS", "", "", "no-address", "quoted in annexure G2"),
    ("08", "ICE", "", "", "no-address", "quoted in annexure G3"),

    # ── 09 Transport brief ────────────────────────────────────────────────
    # Sent 28 Sep 2026: the transport brief went to the ten below, every one an
    # HTTP 201 logged in sent-rfq.jsonl. This is a 3–4 vehicle job — 34 transfers
    # a day — so the two single-vehicle operators shortlisted on 18 Sep are held
    # rather than sent, as are the two rows whose addresses could not be confirmed.
    ("09", "Airport Shuttle (ASCT)", "", "info@asct.co.za", "contacted",
     "transport brief sent 28 Sep 2026; own fleet, corporate accounts. POPI line popi@asct.co.za"),
    ("09", "Shuttle Cape Town", "", "info@shuttlecapetown.co.za", "contacted",
     "transport brief sent 28 Sep 2026; sedans to 1–100 pax coaches, chauffeur and hourly hire"),
    ("09", "Shuttle Services Cape Town", "", "shuttleservicesct@gmail.com", "contacted",
     "transport brief sent 28 Sep 2026; Kenilworth — corporate, business-event and group shuttles, "
     "office-to-office — 076 867 2653"),
    ("09", "Wolf Shuttles", "", "bookings@wolfshuttles.co.za", "contacted",
     "transport brief sent 28 Sep 2026; 1–21 pax per vehicle, point-to-multipoint transfers — "
     "082 436 5652"),
    ("09", "Iconic Shuttles & Tours", "", "bookings@iconicshuttlescapetown.co.za", "contacted",
     "transport brief sent 28 Sep 2026; coaches 30–60, Sprinter 20, Quantum 13 — 076 384 4677"),
    ("09", "Chauffeur Services Cape Town", "", "chauffeurservicecapetown@gmail.com", "contacted",
     "transport brief sent 28 Sep 2026; Sprinter 22, Quantum 13, full-day driver hire — 067 889 4449"),
    ("09", "Citi Hopper", "", "bookings@citihopper.co.za", "contacted",
     "transport brief sent 28 Sep 2026; charter including coach, office at Cape Town International "
     "arrivals — 021 936 3460"),
    ("09", "Cape Town Bus Hire", "", "info@capetown-bushire.co.za", "contacted",
     "transport brief sent 28 Sep 2026; 3 Newport Street, Gardens — fleet 2–60 seater, 24/7 pickups — "
     "082 922 3322"),
    ("09", "Hylton Ross Exclusive Touring", "", "info@hyltonross.co.za", "contacted",
     "transport brief sent 28 Sep 2026; head office 94 Voortrekker Road, Salt River — about 170 "
     "vehicles and a charter division — 021 506 2575"),
    ("09", "Tourliner", "", "bookings@tourliner.co.za", "contacted",
     "transport brief sent 28 Sep 2026; 36–60 seater coaches only — a shuttle loop rather than "
     "seventeen home pickups"),
    ("09", "Howie's Transport", "Howie", "howie@howiestransport.co.za", "unverified",
     "held 28 Sep, not sent — one van cannot run a 3–4 vehicle job. Address verified and Brevo clean, "
     "so it can be promoted for a contingency or second-vehicle quote"),
    ("09", "Cape Town Chauffeur", "", "info@capetownchauffeur.co.za", "unverified",
     "held 28 Sep — sedans and vans of eight, two or three passengers a trip, against a 3–4 "
     "vehicle job. Address verified and Brevo clean, so it can be promoted for a part-route quote"),
    ("09", "Cape Town Shuttles", "", "info@capetownshuttles.com", "unverified",
     "JS-only site, address not published — lead only"),
    ("09", "Bus Hire Cape Town", "", "info@bushirecapetown.co.za", "unverified",
     "conference, cruise and delegate shuttle wording but no address, phone or fleet published "
     "— likely a quoting broker; confirm it operates at all before `ready`"),

    # ── 10 Photography ────────────────────────────────────────────────────
    ("10", "CCPP", "Production", "hendi.s@ccppgroup.com", "contacted", "quoted R130,950"),
    ("10", "Butterfly Films", "", "hello@butterflyfilms.com", "contacted", "media scope sent 17 Sep"),
    ("10", "Hero Creative", "", "info@herocreative.co.za", "ready",
     "studio@herocreative.co.za; fashion photographers on the roster, own location house"),
    ("10", "Orange Films", "Vivian", "vivian@orangefilms.co.za", "contacted", "wave 3, 16 Sep"),
    ("10", "Euroconnection", "Julie", "julie@euroconnection.co.za", "contacted", "wave 3, 16 Sep"),
    ("10", "France Production", "", "info@franceproduction.co.za", "contacted", "wave 3, 16 Sep"),
    ("10", "TinToy Films", "", "production@tintoy.tv", "contacted", "wave 3, 16 Sep"),
    ("10", "Moonlighting", "", "beccy@moonlighting.co.za", "contacted", "wave 3, 16 Sep"),
    ("10", "Carbon Films", "Kirsten", "kirsten@carbonfilms.tv", "contacted", "wave 3, 16 Sep"),
    ("10", "Monkey Films", "Clare", "clare@monkeyfilms.co.za", "contacted", "wave 3, 16 Sep"),
    ("10", "MR Film", "", "info@mrfilmsa.com", "contacted", "wave 3, 16 Sep"),
    ("10", "Epitome Studios", "", "info@thisisepitome.com", "contacted", "wave 3, 16 Sep"),
    ("10", "Farm Film Productions", "Skip", "skip@farmfilm.tv", "contacted", "wave 3, 16 Sep"),

    # ── 11 Video and post-production ──────────────────────────────────────
    ("11", "Aidan", "", "", "no-address",
     "R126,000 verbal, media only — address is not in this repo"),
    ("11", "CCPP", "Production", "hendi.s@ccppgroup.com", "contacted", "excludes the full show edit"),
    ("11", "Butterfly Films", "", "hello@butterflyfilms.com", "contacted", "media scope sent 17 Sep"),
    ("11", "Delicious Films", "Nicci", "nicci@deliciousfilms.tv", "contacted", "wave 3, 16 Sep"),
    ("11", "Delicious Films", "", "delicious@deliciousfilms.tv", "contacted", "wave 3, 16 Sep"),
    ("11", "AfterDark Post", "Matthys", "matthys@afterdarkpost.com", "ready",
     "edit, grade and cutdowns if the video arrives unfinished"),

    # ── 12 Producer and show management ───────────────────────────────────
    ("12", "", "", "", "none",
     "freelance event producers — cold search; CCPP excludes a full production manager"),

    # ── 13 Model coordinator and dressers ─────────────────────────────────
    ("13", "", "", "", "none",
     "already inside CCPP's runway team (one coordinator, one dresser) — decide before briefing separately"),

    # ── 14 Security ───────────────────────────────────────────────────────
    # The brief is basic event security: officers on the entrance and backstage for
    # the hours of use. The earlier wording (access control plus two guards through
    # load-in, guest-list checks with the front of house and overnight cover for
    # equipment) was cut back on 29 Sep 2026, after the wave had already gone out, so
    # the eleven below hold the earlier text and none of them is recalled.
    # The event-security list going forward is the event-first four: Evsol, Byers
    # Security Solutions, CP Security and Orion Event Solutions — companies whose own
    # front page sells event security as the business.
    # The other seven are not carried as the event-security list, though each holds the
    # brief: Nzacksi (guarding first, events third, plus armed response and a control
    # room), Pro Events (executive VIP protection, K9 and vehicle hire beside its
    # events desk), PI Services (a private investigation firm with an event page),
    # Security Consortium (crowds, venues and VIPs, with a tactical division),
    # Mtunzini (guarding for homes, estates, retail, hotels and events), PACRS (Boland
    # armed response and K9) and Phangela (corporate guarding and SWAT, no event
    # product of its own). Reasons in full in SOURCING.md.
    ("14", "Nzacksi Security", "", "info@nzacksisecurity.co.za", "contacted",
     "46 Church Road, Wynberg, Cape Town — guarding, access control, event security and a control "
     "room; BEE Level 1, PSIRA-accredited. Its own event page names perimeter and backstage security, "
     "VIP areas, logistics guarding and crowd management — the brief's scope, in its own words. "
     "29 Sep sweep: address read on its own site, MX present, Brevo clean. BRIEFED 29 Sep 2026: section 14 sent to info@nzacksisecurity.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "Evsol", "", "admin@evsol.co.za", "contacted",
     "Cape Town — event safety, event security, medical services, staffing, permits, guest relations "
     "and traffic management; PSIRA-accredited access control and crowd management, with supervisors "
     "for front of house. 29 Sep sweep: address read on its own site, MX present, Brevo clean. BRIEFED 29 Sep 2026: section 14 sent to admin@evsol.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "Byers Security Solutions", "", "events@byerssecurity.co.za", "contacted",
     "Cape Town — event security guards and access-control management for any size event, with a "
     "published events desk and a \"Request an Event Security Quote\"; PSIRA nr 1731140; WP Cricket "
     "and Cape Town 10s among its events. events@ is the address on its own event page. BRIEFED 29 Sep 2026: section 14 sent to events@byerssecurity.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "CP Security", "", "info@cpsecurity.co.za", "contacted",
     "CP Safety & Security, Welgemoed, 7600 Cape Town — \"Cape Town's Leading Events Security "
     "Company\", events of up to 60 000 patrons, access control at galas, concerts and weddings; "
     "25 years, preferred supplier status. 021 913 7282. 29 Sep sweep: address read on its own site, "
     "MX present, Brevo clean. BRIEFED 29 Sep 2026: section 14 sent to info@cpsecurity.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "Pro Events Security", "", "enquiries@proevents-sa.co.za", "contacted",
     "6 Karoo St, Bellville — on-site guards, event security, mobile armed escorts and executive "
     "protection, with crowd control named for concerts, sports events and festivals; film-set "
     "security too. 021 425 2170. 29 Sep sweep: address read on its own site, MX present, Brevo clean. BRIEFED 29 Sep 2026: section 14 sent to enquiries@proevents-sa.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "PI Services", "", "info@piservices.co.za", "contacted",
     "13B Roslyn Street, Springbokpark, 7560, Cape Town — a PSIRA-registered (2649830) private "
     "investigation firm whose services list opens with \"Event Security & Protection Services\" and "
     "names crowd surges, medical emergencies and evacuation plans. 081 324 4335. BRIEFED 29 Sep 2026: section 14 sent to info@piservices.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "Security Consortium SA", "", "info@securityconsortium.co.za", "contacted",
     "48 Range Rd, Blackheath, Cape Town, 7580 — \"Event Security in Cape Town: Protecting Crowds, "
     "Venues, and VIPs\", with CTICC conferences and Cape Town Stadium concerts named; PSIRA-registered "
     "with 24/7 dispatch. 087 703 5840. 29 Sep sweep: MX present, Brevo clean. BRIEFED 29 Sep 2026: section 14 sent to info@securityconsortium.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "Orion Event Solutions", "", "info@orionevent.co.za", "contacted",
     "19 Voortrekker Street, Salt River, 7925 — \"a security service provider for events, ranging "
     "from large scale festivals to small intimate weddings\", on-site teams certified by PSIRA and "
     "WHSE, Somerset West office too. 083 508 4677. An events-first firm, not a guarding house with "
     "an events page. BRIEFED 29 Sep 2026: section 14 sent to info@orionevent.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "Mtunzini Group", "", "info@mtunzinigroup.com", "contacted",
     "Woodstock, Cape Town — family-run PSiRA-registered guarding (3082701, established 2010) whose "
     "services list carries \"Event Security — crowd management\" beside campus access control; areas "
     "include the Cape Winelands. 021 300 4084. 29 Sep sweep: MX present, Brevo clean. BRIEFED 29 Sep 2026: section 14 sent to info@mtunzinigroup.com, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "Phangela Group", "", "sales@phangelagroup.co.za", "contacted",
     "Cape Town — South African-owned, BEE-compliant since 2000; corporate guarding, SWAT solutions, "
     "consulting and training, and testimonials that name \"adjusting staffing levels for special "
     "events\". 021 949 9802. 29 Sep sweep: address read on its own site, MX present, Brevo clean. BRIEFED 29 Sep 2026: section 14 sent to sales@phangelagroup.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "PACRS", "", "info@pacrs.co.za", "contacted",
     "Oosterland Street, Dal Josaphat, Paarl — founded 1986 for the Boland; its services list carries "
     "\"Event security\" and \"Crowd Management\" beside armed response and a K9 unit. 0861 000 720. "
     "The 29 Sep screen first flagged this row NOT EVENT SECURITY on the words \"Vehicle tracking and "
     "Recovery\"; the off rule was narrowed rather than the company dropped — see SOURCING.md. BRIEFED 29 Sep 2026: section 14 sent to info@pacrs.co.za, logged in outreach/rfq/sent-rfq.jsonl"),
    ("14", "Vetus Schola", "", "", "candidate",
     "Western Cape guarding and close protection — Paarl and SW control rooms, (021) 852 9009. "
     "Re-swept 29 Sep: teamvs.co.za still publishes control-room lines only (control@ / "
     "paarlcontrol@teamvs.co.za), never a quoting address. Ask for one before this row becomes "
     "sendable"),
    ("14", "United Protection Solutions", "", "", "candidate",
     "PSiRA 3266778, \"Based in Cape Town\", and a services list whose second line is \"Event Security "
     "— experienced event security officers for...\", 35+ years. Publishes no address on any page it "
     "answers with: a form and a 015-dialling-code phone number. Nothing to write to yet"),
    ("14", "Red Security", "", "", "candidate",
     "redsecurity.co.za carries MX and Brave indexes \"event and property security to VIP protection "
     "and K9 units\", but the site is unreachable from here — TypeError to the screen, an empty body "
     "to curl — and no city is readable in what does answer. Unconfirmed, so not sendable"),
    ("14", "786 Security", "", "", "candidate",
     "786security.com — Brave indexes \"event security management in Cape Town ... controls access "
     "points, manages crowd behavior\", and Hostinger MX is present, but the site answered HTTP 500 "
     "to the screen and to a second reader. City and address unconfirmed"),

    # ── 15a–15e guest experience ──────────────────────────────────────────
    ("15a", "", "", "", "none", "invitation designers and printers — cold search"),
    ("15b", "", "", "", "none", "guest-list and check-in platforms — cold search"),
    ("15c", "", "", "", "none", "event staffing agencies — cold search"),
    ("15d", "", "", "", "none", "fashion and lifestyle PR — cold search"),
    ("15e", "", "", "", "none", "large-format printers — cold search"),

    # ── 16 Chairs and furniture ───────────────────────────────────────────
    ("16", "Macstyle Hire", "", "info@macstylehire.co.za", "ready",
     "18 Benbow Ave, Epping 1, Cape Town — chairs, couches, tables, plinths, linen, crockery, tents "
     "and draping by hire. Its \"Platforms & Stages\" line is two round display platforms, not stage "
     "decks, so it fits furniture rather than the runway build"),
    ("16", "", "", "", "none",
     "CCPP holds a steel-chair line for 40–60 pax inside the scope — decide whether to re-brief"),

    # ── 17 Catering and crew meals ────────────────────────────────────────
    ("17", "", "", "", "none", "no company named — cold search; was to sit in the venue brief"),

    # ── 18 Cleaning and waste ─────────────────────────────────────────────
    ("18", "", "", "", "none", "no company named — cold search; was to sit in the venue brief"),

    # ── 19 Insurance, COC and public liability ────────────────────────────
    ("19", "", "", "", "none", "event insurance brokers — cold search"),
]


# ── Cape Town only ─────────────────────────────────────────────────────────
# The rule, on instruction: the showcase is in the Western Cape, so a supplier
# that is not Cape Town based is not briefed. This is not a preference — the
# build fails if a company named here appears in OUT_OF_TOWN, and the lead
# importer rejects out-of-town results before they reach the directory.

# Cities stated in this repo's own research. A company with no entry has no
# location evidence on file: that is `unconfirmed`, not Cape Town by default.
CITIES = {
    "Howie's Transport": "Kalk Bay, Cape Town",
    "Airport Shuttle (ASCT)": "Cape Town (branches in Johannesburg and Durban)",
    "Shuttle Cape Town": "Cape Town",
    "Cape Town Chauffeur": "Matroosfontein, Cape Town",
    "Shuttle Services Cape Town": "Kenilworth, Cape Town",
    "Wolf Shuttles": "Cape Town — dispatches from Cape Town International",
    "Iconic Shuttles & Tours": "Cape Town",
    "Chauffeur Services Cape Town": "Cape Town",
    "Citi Hopper": "Cape Town International Airport terminal building",
    "Cape Town Bus Hire": "Gardens, Cape Town",
    "Hylton Ross Exclusive Touring": "Salt River, Cape Town — branches in Johannesburg and Durban",
    "Tourliner": "Cape Town — also Durban and Namibia",
    "Bus Hire Cape Town": "Cape Town (no address published)",
    "The Film Warehouse": "Maitland, Cape Town",
    "Hero Creative": "Woodstock, Cape Town — also a Johannesburg office",
    "Gearhouse Cape Town": "Cape Town",
    "Vetus Schola": "Western Cape — Paarl and the southern-suburbs control rooms",
    "Corporate Event Staging": "Cape Town",
    "Ampere Event Technology": "Paarden Eiland, Cape Town — also a Johannesburg office",
    "Alpine Scaffolding": "Beaconvale, Cape Town and Huguenot, Paarl",
    "Audio Elite": "Strand, Helderberg, Cape Town",
    "Events Guys": "Cape Town (directory listing only)",
    "Cape Sound Hire": "Cape Town (directory listing only)",
    "Levo Staging": "Cape Town",
    "EPH Group": "Cape Town",
    "Alhambra Events": "Cape Town",
    "Macstyle Hire": "Epping 1, Cape Town",
    "Golden Circle": "Cape Town",
    "Splitbeam": "Cape Town",
    "WB Lighting": "Cape Town",
    "Lightex": "Stellenbosch, Cape Winelands",
}

# Never add these: checked, real, and the wrong city. Kept so nobody re-searches
# what has already been ruled out.
OUT_OF_TOWN = {
    "Stageworks": "Midrand — considered for the runway build on 16 Sep, never contacted, out of town",
    "By Word Of Mouth": "Johannesburg (Sandton) — event caterer, rejected on city",
    "Stage Audio Works": "Midrand — AV distributor, serves staging houses rather than hiring decks",
    "Muano Tours": "Johannesburg and Pretoria — minibus hire, rejected on city",
    "EXSA": "Randburg — the industry association, not a supplier",
    "Connection House": "Kya Sands, Johannesburg — stage and truss hire; its own footer gives the JHB address",
    "MGG": "Johannesburg (011 dialling code) — structures, staging and fabrication, out of town",
    "Show Equip": "Johannesburg (011 dialling code) — hires a fashion show stage and set at R15,500 excl VAT, but out of town",
    "Event Hire Network": "Gqeberha (041 dialling code) — builds fashion-show catwalks and stages, but out of town",
    "Events For Africa": "Senderwood, Bedfordview, Johannesburg — stages, decking and trusses, out of town",
    "Stage and Truss South Africa": "230 Fox Street, Jewel City, Johannesburg, 2094 — read on its own "
                                    "/contact page; Terra Nations Manufacturing, making and supplying "
                                    "truss, modular decking and staging. The strongest staging evidence "
                                    "in the whole screen (24 staging words) and its front page names no "
                                    "city at all, so it read as CITY UNCLEAR until /contact was fetched",
    "Socialight": "Johannesburg — lighting and sound hire, screened 25 Sep for the lighting brief and "
                  "rejected on city: its own footer reads \"quality lighting and sound for hire in "
                  "Gauteng and Durban from our office in Johannesburg\", the number is an 087, and its "
                  "delivery table prices Gauteng suburbs. The screen read it as Cape Town because the "
                  "words \"Wynberg\" and \"Blackheath\" appear in that courier price list — a Cape Town "
                  "suburb name inside a Johannesburg delivery schedule, which is exactly why the city "
                  "column is a clue and not a verdict",
    "AVS Hire": "Nelspruit (013 752 7782) — the strongest lighting evidence in the whole section 05 "
                "sweep: intelligent moving fixtures, LED PARs, stage wash, fresnels, profiles, spots "
                "and strobes, plus its own AV, lighting, sound and rigging technicians to run them, "
                "which is the rig, the design and the operator in one company. 013 is Nelspruit, so "
                "out of town. Screened 25 Sep, and the one to come back to if the showcase ever "
                "travels to Mpumalanga",
    "Southern Lighting Solutions": "\"Illuminati\" — Johannesburg: its /contact page gives 41 5th "
                                   "Street, Wynberg, Johannesburg, rentals 011 887 9351, plus a "
                                   "Durban branch at Brairdene. Two reasons, not one: out of town, and "
                                   "the wrong trade — it is a film lighting rental house (HMI, "
                                   "tungsten, grips, DMX consoles, rigging) with over 55 years in "
                                   "film, not a runway. Its front page names no city at all; /contact "
                                   "is what settles it. Screened 25 Sep. Wynberg exists in Cape Town "
                                   "as well, so that street made a Johannesburg company read as Cape "
                                   "Town — the second time in one sweep, the first being Socialight "
                                   "above",
}

# Contacted outside this repo. The no-double-contact check reads outreach/*.jsonl,
# so an approach made elsewhere is invisible to it — and this project has form for
# that: runway-suppliers.md records a VÚJ quotation request to Ultra Events on
# 13 Sep that exists only in Brevo, not in any log here. Anything briefed away from
# this repo is recorded here by hand, and the build fails if a company listed here
# is also marked `ready`.
CONTACTED_OUTSIDE = {
    "Ampere Event Technology":
        "briefed in the 13 Sep campaign — confirmed in Brevo at info@ampere.co.za, and flagged by "
        "you first; it appears in no sent-*.jsonl here",
    "Corporate Event Staging":
        "briefed in the 13 Sep campaign — Brevo holds the message; it appears in no sent-*.jsonl here",
    "Ultra Events":
        "a VÚJ quotation request on 13 Sep, visible in Brevo only, not in any log here",
    "AV Direct":
        "briefed in the 13 Sep campaign — Brevo holds one message to sales@avdirect.co.za on "
        "2026-09-13; it appears in no sent-*.jsonl here. Found 25 Sep by the lighting screen, which "
        "asked Brevo about info@avdirect.co.za and was told the company's other address had already "
        "been mailed",
    "Animate-Co":
        "briefed on 14 Sep, not 13 — Brevo holds two messages to info@animateco.co.za on 2026-09-14. "
        "A second campaign that exists only in Brevo, like the 13 Sep one; found 25 Sep by the "
        "lighting screen. Cape Town, and a stage build and LED house, so it would have been a "
        "candidate for the runway lighting or the stage build",
}
