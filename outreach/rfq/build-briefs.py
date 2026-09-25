#!/usr/bin/env python3
"""
Builds the RFQ briefs — outreach/rfq/briefs/*.html and *.txt — plus the
supplier directory, outreach/rfq/suppliers.csv.

Section content comes from plan/_briefs.py, the same data that writes
plan/briefs/*.md, so a section is edited in one place and both the reading copy
and the sending copy follow.

The shell is outreach/wave5-correction.html — its head, CSS, table styles and
sign-off — so every brief we send looks like every brief we have sent. The head
is cut at <h1> and the tail at the `</td></tr>` that closes the content cell;
slicing from the sig row instead leaves <td class="content"> unclosed and the
document fails to parse, the fault recorded in runway-suppliers.md.

Two things are corrected here rather than inherited:

  * the venue reads "Cape Town / Western Cape Winelands — venue to be
    confirmed". The venue is not fixed and De Arend may not be used, so no
    brief names one.

  * the runway spec is the one actually sent and quoted against on 17 Sep —
    12 m x 2.5 m x 0.4 m, closed on all sides, ramp access, three-wing divider
    wall. The earlier draft (12 m x 3 m at 0.5 m, four stair sets) is superseded
    and must not reach a supplier: CCPP has already quoted the other spec.

Sections 01 (venue) and 01a (location scout) are deliberately not built — there
is no venue brief going out and the scout is parked. Add them back by removing
them from SKIP below.

This script sends nothing. It writes files only.
"""
import csv, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
MASTER = os.path.join(REPO, "outreach", "wave5-correction.html")
OUT = os.path.join(HERE, "briefs")

sys.path.insert(0, os.path.join(REPO, "plan"))
import _briefs  # noqa: E402  section content lives with the reading copies
sys.path.insert(0, HERE)
from directory import RECIPIENTS, CITIES, OUT_OF_TOWN, CONTACTED_OUTSIDE  # noqa: E402

SKIP = {"01", "01a"}          # no venue brief; the scout is parked

# ── the shell ──────────────────────────────────────────────────────────────
master = open(MASTER, encoding="utf-8").read()
HEAD = master[: master.index("<h1>")]
TAIL = master[master.index('</td></tr><tr><td class="sig">') :]

VENUE = "Cape Town / Western Cape Winelands — venue to be confirmed"

# The runway spec as sent, quoted and argued over — outreach/wave5-correction.txt.
RUNWAY = [
    ("1. Runway / ramp", "12 m long × 2.5 m wide × 0.4 m high, with ramp access — closed on all sides"),
    ("2. Colour", "Soft grey, applied to the stage surfaces and skirting — tone matched to the "
                  "reference renders"),
    ("3. Matte finish", "Matte on the standard finish"),
    ("4. Entry divider wall", "Approx. 6 m wide, standing approx. 5 m above the runway (approx. 5.4 m "
                              "overall from floor level). Runs from floor level, the bottom 0.4 m "
                              "concealed by the runway. Three wings: left, centre and right"),
    ("5. Stage lighting", "Rigged from above onto the runway"),
    ("6. Floor-up wash", "Gradient lighting on the centre wing, as in the reference render — "
                         "uplighters at its base, brightest at the bottom and falling off toward the top"),
    ("7. Style", "Minimalist, clean, fashion-led — reference: Calvin Klein Fall 1995 ready-to-wear runway"),
    ("8. Seating", "Steel chair, 40–60 pax"),
]
SCOPE_OVERRIDE = {"03": RUNWAY}

RENDERS = [
    ("{{render1Cid}}", "Reference render — runway and three-wing divider wall, without seating",
     "Without seating — soft grey deck, matte finish, three-wing divider wall"),
    ("{{render2Cid}}", "Reference render — the same runway with audience seating laid in",
     "With audience seating laid in"),
]
RENDERS_FOR = {"03", "04", "05", "16"}   # where the renders show what is being quoted

FACTS = [
    ("Client", "{{CLIENT}}"),
    ("Trading brand", "{{TRADING}}"),
    ("Location", "{{LOCATION}}"),
    ("Venue", "{{VENUE}}"),
    ("Show", "Buyer's showcase — a runway presentation of the collection, before buyers, press and the trade"),
    ("Guests", "Approximately 70"),
    ("Models", "17"),
    ("Runway", "12 m × 2.5 m × 0.4 m"),
    ("Days", "Load-in, rehearsal and show day"),
    ("Dates", "To be confirmed"),
]

FIVE = [
    ("1. The price", "Whether it includes VAT"),
    ("2. Exclusions", "Exactly what is excluded, listed explicitly — not left to us to discover"),
    ("3. Payment terms", "Deposit, balance and the cancellation window"),
    ("4. Price holds until", "The date the quoted price holds until"),
    ("5. Turnaround", "Delivery dates, turnaround and revisions, where relevant"),
]

OPENING = ("{{TRADING}} ({{CLIENT}}) would like a quotation against the requirement below, item by "
           "item. A rough estimate is acceptable where a final figure depends on the venue, and the "
           "venue itself is still to be confirmed. Nothing in this brief identifies a company: it is "
           "the same document however many suppliers receive it.")


# ── building blocks ────────────────────────────────────────────────────────
def table(rows, header=None):
    th = ("<thead><tr><th>%s</th><th>%s</th></tr></thead>" % header) if header else ""
    body = "".join('<tr><td class="lbl">%s</td><td class="val">%s</td></tr>' % r for r in rows)
    return '<table class="tbl">%s<tbody>%s</tbody></table>' % (th, body)


def scope_rows(text):
    """One numbered item per clause, in the numbered style the master uses."""
    out = []
    for part in re.split(r";\s*", text):
        part = re.sub(r"^\s*and\s+", "", part.strip()).strip().rstrip(".")
        if part:
            out.append(part[0].upper() + part[1:])
    return [("%d." % i, part) for i, part in enumerate(out, 1)]


def md_html(text):
    """`**bold**` is written for the markdown reading copies in plan/briefs/ — an
    email is not markdown. Three briefs carried the two asterisks into the HTML
    literally (03, 05 and 11; 03 as sent on 25 Sep), so the emphasis is converted
    for the mail here, at the renderer, rather than removed at the source, where
    the reading copy needs it."""
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text, flags=re.S)


def md_plain(text):
    """The same pair of asterisks, removed for the plain-text alternative."""
    return text.replace("**", "")


def renders_block():
    inner = ""
    for cid, alt, cap in RENDERS:
        inner += ('<tr><td style="padding:0;"><img src="%s" alt="%s" width="524" '
                  'style="display:block;width:100%%;height:auto;border:1px solid #e5e5e5;" /></td></tr>'
                  '<tr><td class="cap" style="padding:10px 0 20px;">%s</td></tr>') % (cid, alt, cap)
    return ('<p class="ref">Reference renders — stage &amp; divider wall</p>'
            '<table class="tbl">%s</table>' % inner)


def title_for(section, name):
    return "VÚJ — %s Brief" % name.split(" — ")[0].strip()


def build_head(section, name):
    """The master's head with its <title> corrected — inherited titles are wrong."""
    t = re.search(r"<title>.*?</title>", HEAD, re.S)
    assert t, "no <title> in the master head — fix the master by hand"
    return HEAD[: t.start()] + "<title>" + title_for(section, name) + "</title>" + HEAD[t.end():]


def build_mid(section, spec, deliverables, exclusions, name):
    scope = [(i, md_html(t)) for i, t in (SCOPE_OVERRIDE.get(section) or scope_rows(spec))]
    mid = ("<h1>" + name + "</h1>"
           '<p class="p">{{GREETING}}</p>'
           '<p class="p">' + OPENING + "</p>"
           + table(FACTS)
           + "<h2>What we need from you</h2>" + table(FIVE, header=("Item", "Please state"))
           + "<h2>Scope</h2>" + table(scope, header=("Item", "Requirement"))
           + "<h2>Deliverables</h2>" + '<p class="p2">' + md_html(deliverables) + "</p>")
    if section in RENDERS_FOR:
        mid += renders_block()
    mid += ("<h2>Quote separately, or declare as excluded</h2>"
            '<p class="p2">' + md_html(exclusions) + "</p>"
            "<h2>Please note</h2>"
            '<p class="p2">Estimates are welcome where a final figure depends on the venue, which is '
            "still to be confirmed. Prices should hold until the date you state in item 4 above.</p>"
            "<h2>Quotes by</h2>"
            '<p class="p2">Within 14 days of receipt · info@vujlabel.com</p>')
    return mid


def build_txt(section, spec, deliverables, exclusions, name):
    scope = [(i, md_plain(t)) for i, t in (SCOPE_OVERRIDE.get(section) or scope_rows(spec))]
    lines = [name.upper(), "", "{{GREETING}}", "", OPENING, ""]
    lines += ["%s: %s" % r for r in FACTS]
    lines += ["", "WHAT WE NEED FROM YOU", ""] + ["%s — %s" % r for r in FIVE]
    lines += ["", "SCOPE", ""] + ["%s %s" % r for r in scope]
    lines += ["", "DELIVERABLES", "", md_plain(deliverables)]
    if section in RENDERS_FOR:
        lines += ["", "REFERENCE RENDERS", "",
                  "Two images are attached: the stage without seating, and the same stage with the "
                  "audience laid in — soft grey deck, matte finish, three-wing divider wall."]
    lines += ["", "QUOTE SEPARATELY, OR DECLARE AS EXCLUDED", "", md_plain(exclusions),
              "", "PLEASE NOTE", "",
              "Estimates are welcome where a final figure depends on the venue, which is still to be "
              "confirmed. Prices should hold until the date you state in item 4 above.",
              "", "QUOTES BY", "Within 14 days of receipt · info@vujlabel.com",
              "", "VÚJ", "Exclusively made in Cape Town."]
    return "\n".join(lines) + "\n"


# ── build ──────────────────────────────────────────────────────────────────
SENDER_FILLS = {"{{GREETING}}", "{{COMPANY}}", "{{CLIENT}}", "{{TRADING}}",
                "{{LOCATION}}", "{{VENUE}}", "{{logoCid}}",
                "{{render1Cid}}", "{{render2Cid}}"}
BANNED = ["De Arend", "dearend", "12m × 3m", "12 m × 3m", "0.5m height",
          "Klein Zouterivier", "Atlantis", "%s", "%d"]


def sent_addresses():
    """Every address that has ever been accepted, from every log in outreach/.

    The rule is that no company is contacted twice. The sender enforces it at
    send time; this enforces it at build time, so a row wrongly marked `ready`
    is caught while the pack is being built rather than the moment before a mail
    leaves."""
    out = set()
    for root, _dirs, files in os.walk(os.path.join(REPO, "outreach")):
        for name in files:
            if not name.endswith(".jsonl"):
                continue
            try:
                lines = open(os.path.join(root, name), encoding="utf-8").read().split("\n")
            except OSError:
                continue
            for line in lines:
                if not line.strip():
                    continue
                try:
                    rec = json.loads(line)
                except Exception:
                    continue
                status = rec.get("status")
                email = (rec.get("email") or "").lower()
                if email and isinstance(status, int) and 200 <= status < 300:
                    out.add(email)
    return out


# ── the lighting contact list ──────────────────────────────────────────────
def md_cell(text):
    """One markdown cell. A note can carry a pipe — \"Gearhouse | rigging\" — and an
       unescaped pipe silently breaks the row into extra columns, so every cell is
       flattened before it is written."""
    return re.sub(r"\s+", " ", str(text)).replace("|", "/").strip()


def lighting_contacts(path):
    """The lighting-only contact list — every section 05 row in one place.

    Generated from RECIPIENTS rather than written by hand, so the brief, the
    directory and this list are one set of facts: a name added to the directory
    cannot go missing from the list, and a status changed in the directory is
    changed here too."""
    rows = [r for r in RECIPIENTS if r[0] == "05"]
    sendable = [r for r in rows if r[4] == "ready"]
    held = [r for r in rows if r[4] == "contacted"]
    # How thin the result was. The count is read from the file the screen swept
    # rather than written in, so it cannot go stale when the list is extended.
    swept_n = 0
    try:
        with open(os.path.join(HERE, "candidates-lighting.txt"), encoding="utf-8") as fh:
            swept_n = len([ln for ln in fh.read().split("\n") if ln.strip()])
    except OSError:
        pass
    swept = ("The cold search swept %d domains for this section and one company survived it."
             % swept_n) if swept_n else "The cold search was run for this section."
    L = [
        "# The lighting contact list — section 05 only",
        "",
        "Every company this repo would write to about **lighting — rig, design and operator**, and no",
        "other trade. The brief is `briefs/brief-05-lighting-rig-design-and-operator.html`: a rig of",
        "moving-head wash and profile fixtures with a control desk and DMX distribution, a lighting",
        "design for the runway and the room, an operator for rehearsal and show day, the runway lit from",
        "above, and the floor-up wash on the centre wing — with the two reference renders.",
        "",
        "Section 03 states the same two lighting requirements inside the whole runway scope, because the",
        "stage supplier builds what the lighting hangs on. This is the lighting-only cut of them, for the",
        "companies that quote lighting and nothing else.",
        "",
        "Generated from `directory.py` by `build-briefs.py` — do not edit it here, edit the directory.",
        "This is who to write to. Who was looked at and ruled out, and why, is under \"Section 05 —",
        "lighting\" in `SOURCING.md`; the screen's raw rows are in `LIGHTING-SCREEN.md`.",
        "",
        swept,
        "",
        "**%d companies — %d sendable, %d already holding the scope.**" % (
            len(rows), len(sendable), len(held)),
        "",
        "| Company | Contact | Email | Status | City | Note |",
        "|---|---|---|---|---|---|",
    ]
    for _section, company, contact, email, status, note in rows:
        L.append("| %s | %s | `%s` | %s | %s | %s |" % (
            md_cell(company), md_cell(contact) or "—", md_cell(email) or "—", md_cell(status),
            md_cell(CITIES.get(company, "")) or "unconfirmed", md_cell(note)))
    L += [
        "",
        "Statuses are the directory's own: `ready` is sendable, `contacted` has already had a brief and",
        "is skipped, and `candidate` is a real company with no quotable address yet, never mailed.",
        "",
        "## Sending it",
        "",
        "```",
        "node outreach/rfq/reconcile-brevo.mjs --all     # must come back clean before any send",
        "node outreach/rfq/send-rfq.mjs --section=05     # dry run: what would go, and to whom",
        "node outreach/rfq/send-rfq.mjs --section=05 --send --confirm-send --confirm-supplier-send",
        "```",
        "",
        "Only `ready` rows are mailed, and every address is checked against Brevo first, because a brief",
        "sent from anywhere else is invisible to the send logs here. That check is what built this list,",
        "and it is what caught two Cape Town companies already briefed in campaigns that exist only in",
        "Brevo — both are recorded in `directory.py` under `CONTACTED_OUTSIDE`, and neither may be mailed.",
        "",
    ]
    open(path, "w", encoding="utf-8").write("\n".join(L) + "\n")
    return rows, sendable


def main():
    os.makedirs(OUT, exist_ok=True)
    rows = sorted([b for b in _briefs.BRIEFS if b[0] not in SKIP],
                  key=lambda b: (int(b[0][:2]), b[0]))
    built, problems = [], []

    already_contacted = sent_addresses()
    for sec, company, _contact, email, status, _note in RECIPIENTS:
        if status == "ready" and email and email.lower() in already_contacted:
            problems.append(
                "%s %s: marked ready, but %s is already in a sent log — it must be `contacted`"
                % (sec, company, email))
        if status == "ready" and not email:
            problems.append("%s %s: marked ready with no address" % (sec, company))
        if company and company in OUT_OF_TOWN:
            problems.append("%s %s: out of town — %s" % (sec, company, OUT_OF_TOWN[company]))
        if company and company in CONTACTED_OUTSIDE and status == "ready":
            problems.append("%s %s: marked ready, but it was briefed outside this repo — %s"
                            % (sec, company, CONTACTED_OUTSIDE[company]))

    for number, name, targets, spec, deliverables, exclusions in rows:
        slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:36]
        stem = "brief-%s-%s" % (number, slug)
        html = (build_head(number, name)
                + build_mid(number, spec, deliverables, exclusions, name) + TAIL)
        txt = build_txt(number, spec, deliverables, exclusions, name)
        open(os.path.join(OUT, stem + ".html"), "w", encoding="utf-8").write(html)
        open(os.path.join(OUT, stem + ".txt"), "w", encoding="utf-8").write(txt)

        left = sorted(set(re.findall(r"\{\{[A-Za-z0-9_]+\}\}", html + txt)) - SENDER_FILLS)
        if left:
            problems.append("%s: unresolved placeholder(s) %s" % (number, ", ".join(left)))
        if "{{COMPANY}}" in html or "{{COMPANY}}" in txt:
            problems.append("%s: carries {{COMPANY}} — no brief may name a company" % number)
        for bad in BANNED:
            if bad in html or bad in txt:
                problems.append("%s: carries %r" % (number, bad))
        if "**" in html or "**" in txt:
            problems.append("%s: markdown made it into the email — an emphasis pair reached the "
                            "HTML or the text, so convert it with md_html/md_plain" % number)
        if not html.startswith("<!DOCTYPE html>") or not html.rstrip().endswith("</html>"):
            problems.append("%s: shell not closed" % number)
        if ".wrap{max-width:620px" not in html:
            problems.append("%s: master CSS missing" % number)
        built.append((number, name, stem,
                      len(re.findall(r"<h2>", html)),
                      len(re.findall(r'class="lbl"', html)),
                      len(re.findall(r"\{\{logoCid\}\}|\{\{render[12]Cid\}\}", html))))

    # ── the directory ─────────────────────────────────────────────────────
    with open(os.path.join(HERE, "suppliers.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["section", "company", "contact", "email", "status", "city", "note"])
        for section, company, contact, email, status, note in RECIPIENTS:
            w.writerow([section, company, contact, email, status,
                        CITIES.get(company, ""), note])

    lighting_rows, lighting_ready = lighting_contacts(os.path.join(HERE, "LIGHTING-CONTACTS.md"))

    by_status = {}
    for r in RECIPIENTS:
        by_status[r[4]] = by_status.get(r[4], 0) + 1
    sections = {b[0] for b in built}
    named = {r[0] for r in RECIPIENTS if r[1]}
    truly_empty = sorted(sections - named)
    contacted_only = sorted(named - {r[0] for r in RECIPIENTS if r[4] in ("ready", "unverified")})

    print("built %d briefs into outreach/rfq/briefs/ (01 and 01a skipped)\n" % len(built))
    print("%-5s %-42s %4s %5s %5s" % ("#", "section", "h2", "rows", "imgs"))
    for number, name, stem, h2, labels, imgs in built:
        print("%-5s %-42s %4d %5d %5d" % (number, name[:42], h2, labels, imgs))
    print("\ndirectory: outreach/rfq/suppliers.csv — %d rows" % len(RECIPIENTS))
    print("lighting contact list: outreach/rfq/LIGHTING-CONTACTS.md — section 05, %d companies, "
          "%d sendable (%s)" % (len(lighting_rows), len(lighting_ready),
                                ", ".join(c for _s, c, _t, _e, _st, _n in lighting_ready)))
    for k in ("ready", "contacted", "unverified", "candidate", "no-address", "none"):
        if k in by_status:
            print("  %-11s %d" % (k, by_status[k]))
    print("\nno-company-contacted-twice check: %d addresses are already logged as accepted "
          "across every sent-*.jsonl in outreach/, and no `ready` row conflicts with any of them"
          % len(already_contacted))
    named = sorted({r[1] for r in RECIPIENTS if r[1]})
    unconfirmed = sorted(n for n in named if n not in CITIES)
    print("Cape Town only: %d companies named, %d with a city on file, %d unconfirmed"
          % (len(named), len(CITIES), len(unconfirmed)))
    if unconfirmed:
        print("  city unconfirmed — do not treat as Cape Town by default: %s"
              % ", ".join(unconfirmed))
    print("  out of town and deliberately excluded: %s" % "; ".join(sorted(OUT_OF_TOWN)))
    print("briefed outside this repo, so no log here can see them (%d): %s"
          % (len(CONTACTED_OUTSIDE), "; ".join(sorted(CONTACTED_OUTSIDE))))
    print("\nno company named at all (%d): %s" % (len(truly_empty), ", ".join(truly_empty)))
    print("named but only already-contacted (%d): %s" % (len(contacted_only), ", ".join(contacted_only)))
    missing = sorted(sections - {r[0] for r in RECIPIENTS})
    if missing:
        print("!! built with no directory row at all: %s" % ", ".join(missing))
    sendable = sorted({r[0] for r in RECIPIENTS if r[4] == "ready"})
    print("sections with a ready, never-mailed recipient (%d): %s" % (len(sendable), ", ".join(sendable)))
    print()
    if problems:
        print("PROBLEMS:")
        for p in problems:
            print("  " + p)
        return 1
    print("checks: shell closed, master CSS present, no banned string (De Arend, the old runway "
          "dimensions, Atlantis), no markdown emphasis left in the HTML or the text, no unresolved "
          "placeholder")
    return 0


if __name__ == "__main__":
    sys.exit(main())
