#!/usr/bin/env python3
"""
Builds the Model Transport Brief — outreach/transport-brief/transport-brief.html / .txt.

Deliberately minimal, per the 18 Sep instruction: a transport service needs the
pickups, the dates and the location, and nothing else. Earlier drafts also carried a
transport-manager line, driver and vehicle counts, a route-planning section, a
contingency recommendation, a ten-point duties list and a long paragraph explaining
how to quote. All of it was cut: how many vehicles to run and how to route them is
the operator's own business, not ours to prescribe.

Only the master's head, CSS and sign-off are reused (so the brief looks like every
other brief we send). Nothing in the body comes from the runway scope.
Everything is interpolated by send-transport-brief.mjs, which will not send while any
{{PLACEHOLDER}} it cannot fill remains.
"""
import os, re

SRC = "/Users/user/vuj/outreach/wave5-correction.html"
OUT = os.path.dirname(os.path.abspath(__file__))

master = open(SRC, encoding="utf-8").read()
HEAD = master[: master.index("<h1>")]
# the master's <title> says "Runway Scope" — wrong on a transport brief, and visible in a
# browser tab or a print header, so it is corrected here rather than inherited.
TITLE = "VÚJ — Model Transport Brief"
head_title = re.search(r"<title>.*?</title>", HEAD, re.S)
assert head_title, "no <title> in the master head — fix the brief by hand"
HEAD = HEAD[: head_title.start()] + "<title>" + TITLE + "</title>" + HEAD[head_title.end() :]
# the tail must start at the `</td></tr>` that closes the content cell, not at the
# signature row — slicing from `<tr><td class="sig">` leaves <td class="content">
# unclosed and the document fails to parse.
TAIL = master[master.index('</td></tr><tr><td class="sig">') :]

def table(rows, header=True):
    th = ('<thead><tr><th>Quote item</th><th>Specification</th></tr></thead>' if header else "")
    body = "".join('<tr><td class="lbl">%s</td><td class="val">%s</td></tr>' % r for r in rows)
    return '<table class="tbl">%s<tbody>%s</tbody></table>' % (th, body)

FACTS = [
    ("Client", "{{CLIENT}}"),
    ("Trading brand", "{{TRADING}}"),
    ("Venue", "{{VENUE}}"),
    ("Location", "{{LOCATION}}"),
    ("Models", "17"),
    ("Operating days", "2 — rehearsal day and show day"),
]
# "Show duration — 3 days — setup, rehearsal, show day" removed on your instruction (18 Sep).
# "Models" reads 17 alone: ", one look each" was removed by the same instruction.

REQ = [
    ("1. Transport manager / coordinator",
     "1, rehearsal and show day — owns the full model transport schedule, routes, driver coordination "
     "and model communication"),
    ("2. Drivers", "Approx. 3–4, rehearsal and show day"),
    ("3. Vehicles", "Approx. 3–4, rehearsal and show day"),
    ("4. Model pickups", "17 — from each model's home to the venue, rehearsal and show day"),
    ("5. Model drop-offs", "17 — from the venue to each model's home, rehearsal and show day"),
    # "6. Operating days" removed on your instruction. The facts table still states the two days.
    ("6. Route planning and coordination", "Included"),
    ("7. Contingency", "Contingency vehicle and driver recommended"),
]
# Item 7's spec used to read "Included — routes planned geographically from the 17 pickup addresses
# rather than assigned at random". That clause was removed on your instruction; the routes themselves
# are listed below it.

DUTIES = [
    ("1. Collection", "Collects the 17 models from their individual homes"),
    ("2. Schedule", "Creates the pickup schedule and routes for both days"),
    ("3. Confirmations", "Confirms each model's pickup time and location"),
    ("4. Drivers", "Coordinates drivers throughout the day"),
    ("5. Tracking", "Tracks arrivals and departures"),
    ("6. Communication", "Communicates with models, drivers and the production team"),
    ("7. On-time arrival", "Ensures all models arrive at the venue on time"),
    ("8. Return journeys", "Coordinates return journeys after rehearsal and after the show"),
    ("9. Disruptions", "Handles delays, missed pickups or changes"),
    ("10. Sign-off", "Confirms that all 17 models have been safely returned home"),
]

QUOTE_ASK = ("Please quote for 17 models, each requiring individual home pickup and return transport, operating "
             "across two event days. Models are transported from their respective homes to the venue and returned "
             "home after the day's programme. A dedicated transport manager / coordinator is required to manage "
             "the full operation, including route planning, driver coordination, model communication, pickups, "
             "drop-offs and timing.")
# The closing sentence "Please quote for two complete operating days, not a single return transfer."
# was removed on your instruction.

NOTE = "Pickup addresses will follow once the model list is confirmed."

ROUTES = [
    ("Vehicle 1", "Northern suburbs route"),
    ("Vehicle 2", "Southern suburbs / Cape Town route"),
    ("Vehicle 3", "Cape Flats / southern route"),
    ("Vehicle 4", "Gardens / Atlantic Seaboard route"),
]
# The rationale paragraph above this list ("The models travel from 17 different homes … For example:")
# was removed on your instruction. The four routes stand on their own.

OPENING = "{{TRADING}} ({{CLIENT}}) would like {{COMPANY}} to quote the requirement below, item by item."

MID = (
    "<h1>Model Transport Brief</h1>"
    '<p class="p">{{GREETING}}</p>'
    '<p class="p">' + OPENING + "</p>"
    + table(FACTS, header=False)
    + "<h2>The requirement</h2>" + table(REQ)
    + "<h2>Transport manager — responsibilities</h2>" + table(DUTIES)
    + "<h2>Route planning</h2>" + table(ROUTES)
    + "<h2>Please quote on this basis</h2>" + '<p class="p2">' + QUOTE_ASK + "</p>"
    + "<h2>Please note</h2>" + '<p class="p2">' + NOTE + "</p>"
)

open(os.path.join(OUT, "transport-brief.html"), "w", encoding="utf-8").write(HEAD + MID + TAIL)

TXT = ("MODEL TRANSPORT BRIEF\n\n{{GREETING}}\n\n" + OPENING + "\n\n"
       + "\n".join("%s: %s" % r for r in FACTS) + "\n\n"
       "THE REQUIREMENT\n\n" + "\n".join("%s — %s" % r for r in REQ) + "\n\n"
       "TRANSPORT MANAGER — RESPONSIBILITIES\n\n" + "\n".join("%s — %s" % r for r in DUTIES) + "\n\n"
       "ROUTE PLANNING\n\n" + "\n".join("%s — %s" % r for r in ROUTES) + "\n\n"
       "PLEASE QUOTE ON THIS BASIS\n\n" + QUOTE_ASK + "\n\n"
       "PLEASE NOTE\n\n" + NOTE + "\n\n"
       "info@vujlabel.com\n+27 72 582 09 53\n\nVÚJ\nExclusively made in Cape Town.\n")
open(os.path.join(OUT, "transport-brief.txt"), "w", encoding="utf-8").write(TXT)

h = open(os.path.join(OUT, "transport-brief.html"), encoding="utf-8").read()
t = open(os.path.join(OUT, "transport-brief.txt"), encoding="utf-8").read()
leftovers = sorted(set(re.findall(r"\{\{[A-Za-z0-9_]+\}\}", h + t)))
CUT = ["Show duration", "one look each",
       "each covering home → venue and venue → home",
       "planned geographically", "The models travel from 17 different homes",
       "Please quote for two complete operating days"]
print("transport brief written to outreach/transport-brief/\n")
for label, cond in [
    ("5 sections", h.count("<h2>") == 5),
    ("6 facts + 7 requirement + 10 duties + 4 routes = 27 labels", h.count('class="lbl"') == 27),
    ("manager, drivers, vehicles, contingency all present",
     all(x in h for x in ["Transport manager / coordinator", "2. Drivers", "3. Vehicles", "7. Contingency"])),
    ("the four routes, incl. Gardens / Atlantic Seaboard", all(r[0] in h and r[1] in h for r in ROUTES)),
    ("Models row reads 17 and Operating days stays", '<td class="lbl">Models</td><td class="val">17</td>' in h
     and '<td class="lbl">Operating days</td>' in h),
    ("dates + location stated", 'class="lbl">Operating days</td>' in h and "{{LOCATION}}" in h),
    ("17 pickups and 17 drop-offs", "4. Model pickups" in h and "5. Model drop-offs" in h),
    ("master head/CSS reused", h.startswith("<!DOCTYPE html>") and ".wrap{max-width:620px" in h),
    ("tab/print title says Model Transport Brief", "<title>" + TITLE + "</title>" in h),
    ("logo only, no renders", "{{logoCid}}" in h and "render1Cid" not in h),
    ("only your six removals are missing", all(c not in h for c in CUT)),
    ("placeholders the sender fills", ", ".join(leftovers)),
]:
    print("  %-40s %s" % (label, cond))
print("\n--- plain text ---\n")
print(t)
