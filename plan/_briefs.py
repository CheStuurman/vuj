#!/usr/bin/env python3
"""The brief pack — one brief per section of the showcase, plus a quote tracker.

Run:  python3 plan/_briefs.py
Out:  plan/briefs/brief-NN-slug.md  and  plan/briefs/TRACKER.md
Every brief asks the same five things, because the exclusions are what made the
first comparison between suppliers go wrong.
"""
import pathlib
import re
import sys

PLAN = pathlib.Path(__file__).resolve().parent
OUT = PLAN / "briefs"

PREAMBLE = """# Brief {number} — {title}

**Targets:** {targets}

**The show.** FORMS CLOTHING (PTY) LTD, trading as Vúj, stages a buyer's showcase — a runway presentation of its collection before buyers, press and the trade — in the Western Cape Winelands, venue to be confirmed, in 2027, dates to be confirmed, for approximately 70 guests, seventeen looks on the runway, with a rehearsal day before the show.

**What we need from you.** A written quotation against the scope below, stating five things:

1. the price, and **whether it includes VAT**;
2. exactly what is **excluded**, listed explicitly — not left to us to discover;
3. **payment terms** — deposit, balance, and the cancellation window;
4. the date the price **holds until**;
5. delivery dates, turnaround and revisions, where relevant.

**Scope.** {spec}

**Deliverables.** {deliverables}

**Quote separately, or declare as excluded.** {exclusions}

**Quotes by:** within 14 days of receipt · info@vujlabel.com

---
"""

BRIEFS = [
    ("01", "Venue — location scout and hire",
     "Western Cape Winelands venues · location agencies · cold search",
     "An exclusive-use venue for three days — load-in, show day and load-out — seating about 70, with "
     "space for a runway of 12 to 18 metres, fully indoor and covered, a ceiling height and rigging points "
     "able to carry lighting, a power supply stated in amps and phases, dressing-room space for seventeen "
     "models plus a hair and make-up team, a load-in route that takes a 7-ton truck, parking, toilets and "
     "curfew times.",
     "Venue confirmation and access times, a site plan, rigging certification, an electrical COC if "
     "required, and the name of the venue's technical partner if it has one.",
     "State whether power, rigging, security, cleaning, catering and seating are included or excluded, and "
     "whether the venue requires or prefers particular suppliers."),
    ("02", "Power and distribution",
     "CCPP · generator and power rental firms",
     "A generator of sufficient capacity for lighting, sound, video and catering; a distribution board with "
     "2 × 32A, 2 × Soca and 3 × 15A outlets; all cabling; and an electrical certificate of compliance.",
     "An installed, tested supply with the COC, on site from load-in throughout the show.",
     "State fuel, cable runs beyond the board, standby arrangements, and whether the venue can supply power "
     "instead."),
    ("03", "Stage, runway and sets",
     "CCPP · stage and deck hire firms",
     "A runway 12 m long × 2.5 m wide × 0.4 m high, closed on all sides, with ramp access; a soft grey "
     "finish on the stage surfaces and skirting, matte on the standard finish, tone matched to the "
     "reference renders; an entry divider wall approx. 6 m wide, standing approx. 5 m above the runway "
     "(approx. 5.4 m overall from floor level), three wings — left, centre and right; stage lighting "
     "rigged from above onto the runway; a floor-up wash on the centre wing; steel seating for 40–60 "
     "pax; delivery, setup and strike.",
     "The stage built, dressed and struck, with the deck loading stated.",
     "**Quote separately: the runway without MDF walling and cladding, and a printed backdrop instead.** "
     "State whether chairs, drapes and flooring are included."),
    ("04", "Truss and rigging",
     "CCPP · rigging contractors",
     "Truss totems and spans totalling the quoted lengths, corner blocks, rigging points rated to 0.5 ton, "
     "motors and certification, installation and removal.",
     "A certified rigging system, with the load calculations supplied.",
     "State whether the venue's rigging points may be used, and who signs off the installation."),
    ("05", "Lighting — rig, design and operator",
     "CCPP · independent lighting rental and design",
     "A rig suitable for a runway: moving-head wash and profile fixtures, a control desk, DMX distribution "
     "and cabling; a **lighting design** for the runway and the room, and an operator for rehearsal and "
     "show day; stage lighting rigged from above onto the runway; a floor-up wash — gradient lighting on "
     "the centre wing, as in the reference render, uplighters at its base, brightest at the bottom and "
     "falling off toward the top.",
     "The rig installed, focused and operated, with the design supplied in writing before the build.",
     "State whether the design is included or charged separately, the operator's days, and who supplies "
     "power and rigging."),
    ("06", "Audio and DJ",
     "CCPP · sound rental firms · DJs",
     "A digital desk, two tops and two subs or equivalent, wireless microphones, playback and cabling, plus "
     "a DJ for the show and the reception if required.",
     "A sound system installed, tested and operated through rehearsal and show day.",
     "State whether a sound engineer is included, whether the DJ is a separate fee, and any music licensing."),
    ("07", "Hair and make-up",
     "CCPP (quoted at R112,450) · independent teams",
     "Two lead or key hair stylists, two hair stylists, two lead or key make-up artists and two make-up "
     "artists, for a rehearsal day and show day, including touch-ups between looks.",
     "A team on site from call time to the last look, with kit and consumables.",
     "State kit fees, travel, the number of looks a model, and whether assistants are included."),
    ("08", "Models",
     "The Circle Model Management (R4,500 a model) · NED · BOSS · ICE",
     "Seventeen models for a rehearsal day and show day, walking the runway and available for stills and "
     "content.",
     "Confirmed models with measurements, a call sheet, and attendance at rehearsal.",
     "State usage rights, the usage period, territory and platforms, and any fee for content beyond the show."),
    ("09", "Model transport",
     "Bus and shuttle charter firms · cold search",
     "Transport for seventeen models plus a chaperone between a central Cape Town meeting point and the "
     "venue, for the rehearsal day and the show day, including a return after the show and standby time.",
     "A vehicle and driver per day at stated times, waiting on site.",
     "State standby and overtime rates, and whether the venue's access road suits the vehicle."),
    ("10", "Photography",
     "CCPP (R130,950) · Butterfly · independent photographers",
     "A photographer and a digital assistant with live tethering, for the rehearsal day — runway test and "
     "lookbook stills — and the show day for full-length, detail and audience images; on-site selection, "
     "framing, grading and formatting; and seventeen retouched lookbook images.",
     "A same-day or next-day selection, and the seventeen retouched images on a stated date.",
     "State advanced retouching, the number of images, image rights and usage, and the delivery format."),
    ("11", "Video and post-production",
     "Aidan (R126,000 verbal) · CCPP · Butterfly",
     "Multi-camera coverage of the show day including guest arrival, atmosphere and audience; seventeen "
     "short-form clips with a basic grade; a highlights reel of about 30 seconds; and **a full edit of the "
     "show**.",
     "The clips within 48 hours, the reel within three to five days, and the full edit on a stated date.",
     "State usage rights, platform and territory, revision rounds, raw footage, and whether the full show "
     "edit is included — CCPP excludes it."),
    ("12", "Producer and show management",
     "Freelance event producers · cold search",
     "A producer to hold the show: the schedule and run of show, supplier coordination through load-in, "
     "rehearsal and show day, the call sheet, risk and contingency, on-site management and the strike.",
     "A named producer, a run sheet, a call sheet, and on-site management from load-in to strike.",
     "State production days against show days, expenses, and whether a coordinator or assistant is included."),
    ("15a", "Invitations and RSVP management",
     "Invitation designers and printers · cold search",
     "Invitation design and production, print or digital; a send schedule — save the date, the invitation, "
     "the RSVP deadline and one reminder; RSVP tracking per guest; and dietary and access notes captured at "
     "RSVP.",
     "An RSVP list updated weekly, with confirmed numbers by date.",
     "State the number of invitations, print versus digital, and who manages the list after the deadline."),
    ("15b", "Guest list and accreditation",
     "Guest-list and check-in platforms · cold search",
     "Compiling the guest list by tier — buyers, press, trade and influencers, front row against general — "
     "named accreditation passes, a check-in method such as a tablet with the list, and seat allocation.",
     "A master guest list and a seating plan, locked 48 hours before the show.",
     "State whether the platform is licensed or a spreadsheet, and who staffs the check-in."),
    ("15c", "Front of house and ushers",
     "Event staffing agencies · cold search",
     "Greeters, a check-in desk, cloakroom, seating ushers and one runner, briefed on the run sheet, from "
     "door-open to the last guest.",
     "A staffed front of house with a briefing sheet and a named supervisor.",
     "State the number of staff, hours, overtime, uniform and who supervises them."),
    ("15d", "PR and media outreach",
     "Fashion and lifestyle PR freelancers or agencies · cold search",
     "A press release, invitations to press, an access list for the photographers and videographers, "
     "post-event coverage, and a clippings report.",
     "Coverage, and a report showing where it appeared.",
     "State the press list, whether coverage is guaranteed or best-effort, and any retainer against results."),
    ("15e", "Signage and wayfinding",
     "Large-format printers · cold search",
     "Entrance signage, directional signage from parking to entrance to seating to backstage, a "
     "step-and-repeat or media wall, partner boards, and backstage signage.",
     "Print supplied and installed on site, and dismantled afterwards.",
     "State materials, weatherproofing for outdoor pieces, installation, and the artwork deadline."),
    ("01a", "Location scout — finding and comparing venues",
     "Location agencies · event venue finders · cold search",
     "A shortlist of three to five exclusive-use venues that can take a runway show for about 70 guests, "
     "each returned with: exclusive-use days available, ceiling height and rigging points, power supply in "
     "amps and phases, capacity, indoor and covered space, load-in access for a 7-ton truck, dressing-room "
     "space for seventeen models, parking, toilets, curfew, hire fee and deposit.",
     "A comparison sheet of the shortlist with photographs, the answers above, and a recommendation.",
     "State your fee, whether it is a retainer or per venue, and whether you are paid by the venues."),
    ("13", "Model coordinator and dressers",
     "Freelance coordinators and dressers · cold search",
     "A model coordinator, an assistant and dressers for the rehearsal day and show day: the call sheet, "
     "model call times, fittings, look changes, and the order of looks backstage.",
     "A coordinator on site through rehearsal and show day, with a named assistant and dressers.",
     "State the number of dressers against the number of looks, hours, and whether travel is included."),
    ("14", "Security",
     "Event security companies · the venue's own supplier",
     "Access control at the entrance and backstage, two guards minimum during load-in and load-out, "
     "guest-list checks with the front of house, and overnight security for equipment if the venue has no "
     "secure lock-up.",
     "Guards on site for the stated hours, with a supervisor and a contact number.",
     "State hours, overtime, whether the venue provides security, and whether the equipment can be left "
     "overnight."),
    ("16", "Chairs and furniture",
     "Event furniture hire firms · cold search",
     "Seating for about 70 guests, front-row seating, cocktail furniture for the reception, tables for the "
     "check-in and registration area, and any dressing-room furniture.",
     "Chairs and furniture delivered, set and collected, with the layout agreed beforehand.",
     "State delivery and collection windows, whether setup is included, and what happens if the show runs "
     "late."),
    ("17", "Catering and crew meals",
     "Event caterers · cold search",
     "Catering for approximately 70 guests at the reception, plus crew meals for the build days and the "
     "show day for a team of about 25, and water and refreshments for the models and backstage team.",
     "Food and drink served at stated times, with service staff if required.",
     "State the per-head price, service charges, equipment hire, and whether the venue's kitchen must be "
     "used."),
    ("18", "Cleaning and waste",
     "Event cleaning contractors · the venue's own supplier",
     "Cleaning after load-out, waste removal, bin provision during the show, and handover of the venue in "
     "the condition it was received.",
     "A clean venue at handover, with the waste removed from site.",
     "State the scope — before, during or after the event — and the charge for waste by volume."),
    ("19", "Insurance, COC and public liability",
     "Event insurance brokers · cold search",
     "Public liability cover for the event, including the build days and the show day, cover for hired-in "
     "equipment, and confirmation of the venue's own requirements in writing.",
     "A certificate of cover, issued before load-in, naming the venue as required.",
     "State the limit of indemnity, the excess, whether models and contractors are included, and the cost "
     "of a one-off event policy."),
]


# The reading copies carry the same prohibition as the sending copies that
# outreach/rfq/build-briefs.py builds from this file, and for the same reasons:
# a venue named in a brief is a venue leaked to every supplier who reads it —
# the venue is not fixed and De Arend may not be used — and the superseded
# runway spec (12 m × 3 m at 0.5 m, four stair sets) has already been quoted
# against once, by CCPP. It must not come back in through an edit here.
BANNED = ["De Arend", "dearend", "12 m × 3m", "12m × 3m", "12 m × 3 m", "12m × 3 m",
          "0.5 m height", "0.5m height", "stair sets", "four stair",
          "Klein Zouterivier", "Atlantis", "{{", "%s", "%d"]

# The one spec that has actually been sent and quoted against: 17 September.
CANONICAL_RUNWAY = "12 m long × 2.5 m wide × 0.4 m high"


def slug(title):
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:40]


def main():
    OUT.mkdir(exist_ok=True)
    rows, problems = [], []
    for number, title, targets, spec, deliverables, exclusions in BRIEFS:
        name = "brief-%s-%s.md" % (number, slug(title))
        body = PREAMBLE.format(number=number, title=title, targets=targets, spec=spec,
                               deliverables=deliverables, exclusions=exclusions)
        (OUT / name).write_text(body, encoding="utf-8")
        for bad in BANNED:
            if bad in body:
                problems.append("%s: carries %r" % (number, bad))
        left = sorted(set(re.findall(r"\{[a-z_]+\}", body)))
        if left:
            problems.append("%s: unresolved placeholder(s) %s" % (number, ", ".join(left)))
        if number == "03" and CANONICAL_RUNWAY not in spec:
            problems.append("03: the runway is not the spec sent and quoted against on 17 Sep — "
                            "expected %r" % CANONICAL_RUNWAY)
        rows.append((number, title, targets, name))
    rows.sort(key=lambda row: (int(row[0][:2]), row[0]))

    lines = ["# Quote tracker — the showcase, brief by brief", "",
             "One row per brief. As quotes arrive, fill the three supplier columns with the price, whether it "
             "**includes VAT**, and **what that supplier excludes** — then the terms column with the deposit, "
             "balance and cancellation window, the date the price holds until, and the delivery turnaround. "
             "A blank means still to quote, and the exclusions column is the one that matters: it is what made "
             "the first comparison wrong.", "",
             "| # | Brief | Targets | Supplier 1 — price · VAT · exclusions | Supplier 2 | Supplier 3 | Terms · price holds until · turnaround | Status |",
             "|---|---|---|---|---|---|---|---|"]
    for number, title, targets, name in rows:
        lines.append("| %s | [%s](%s) | %s | | | | | not sent |" % (number, title, name, targets))
    (OUT / "TRACKER.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    print("wrote %d briefs and TRACKER.md into %s" % (len(rows), OUT))
    numbered = [r[0] for r in rows]
    print("sections: %s" % ", ".join(numbered))
    if problems:
        print("\nPROBLEMS:")
        for p in problems:
            print("  " + p)
        return 1
    print("checks: no venue named, the runway is the spec sent and quoted against on 17 Sep, "
          "no superseded dimension, no unresolved placeholder")
    return 0


if __name__ == "__main__":
    sys.exit(main())

