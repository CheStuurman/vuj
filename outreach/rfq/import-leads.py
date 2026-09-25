#!/usr/bin/env python3
"""
Turns saved pages or pasted search results into proposed directory rows.

The cold search cannot be done from this machine: every search engine blocks the
fetch tool (DuckDuckGo and Mojeek serve bot challenges), Yellow Pages returns an
empty body and the SA event portals are parked domains. What works is a browser
on your side and this script on mine.

How to use it
  1. In a browser, search for what the section needs — SOURCING.md lists the
     terms that work per section.
  2. Save the results page, or copy and paste it, into a file under
     outreach/rfq/leads/  (any .txt or .html).
  3. Run:   python3 outreach/rfq/import-leads.py
  4. It prints proposed rows, already formatted for directory.py, and flags
     anything that would break the no-company-contacted-twice rule.

It never edits directory.py itself, and it never marks a row `ready`: an address
found on a directory page is evidence, not proof, so proposals come out as
`unverified`. Move one to `ready` only once you have seen the address on the
company's own site.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
LEADS = os.path.join(HERE, "leads")

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
# a line that looks like a business name rather than a sentence
COMPANY = re.compile(r"^[A-Z][A-Za-z0-9&'’.,()\- ]{2,60}?"
                     r"(Pty\.? ?Ltd|\(Pty\) ?Ltd|\bCC\b|\bInc\b|\bCompany\b)?$")
SKIP_WORDS = ("privacy", "copyright", "cookie", "terms", "login", "signup", "newsletter",
              "unsubscribe", "www", "http", "email address", "phone", "contact us")

# Cape Town only, on instruction. A lead outside the Western Cape is rejected
# rather than flagged, because a Johannesburg supplier cannot build a runway in
# the Winelands without carrying the cost of coming down.
#
# This list is the same list as OUT_TOWN in screen-candidates.mjs, and the two are
# kept in step by hand: the importer rejects a lead the screen has already called
# out of town, so a name in one and not the other is a lead that gets through one
# door and not the other. Suburbs count — Events For Africa writes "7 Civin Drive,
# Senderwood, Bedfordview" and never says Johannesburg. Rosebank is absent on
# purpose: there is a Rosebank in Cape Town as well as in Johannesburg.
OUT_TOWN = re.compile(
    r"\b(Johannesburg|Sandton|Midrand|Randburg|Pretoria|Centurion|Kempton Park|Benoni|"
    r"Boksburg|Germiston|Roodepoort|Soweto|Fourways|Bryanston|Kya Sands|Bedfordview|"
    r"Senderwood|Edenvale|Isando|Jet Park|Woodmead|Sunninghill|Rivonia|Modderfontein|"
    r"Linbro Park|Alberton|Krugersdorp|Vanderbijlpark|Springs|Brakpan|City Deep|Aeroton|"
    r"Selby|Marlboro|Potchefstroom|Durban|"
    r"Bloemfontein|Gqeberha|Port Elizabeth|East London|Polokwane|Nelspruit|Mbombela|"
    r"Kimberley|Pietermaritzburg)\b", re.I)
CAPE_TOWN = re.compile(
    r"\b(Cape Town|Western Cape|Winelands|Paarl|Stellenbosch|Franschhoek|Somerset West|"
    r"Woodstock|Maitland|Bellville|Milnerton|Ndabeni|Salt River|Observatory|Atlantis|"
    r"Kalk Bay|Cape Flats|Paarden Eiland|Epping|Table View|Muizenberg|Hout Bay|Constantia|"
    r"Claremont|Sea Point|Durbanville|Kuils River|Pinelands|Rondebosch|Newlands|Wynberg|"
    r"Simon's Town|Kommetjie|Noordhoek)\b", re.I)


def already_contacted():
    """Every address accepted in any log under outreach/ — the no-double-contact rule."""
    out = set()
    for root, _d, files in os.walk(os.path.join(REPO, "outreach")):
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
                s, e = rec.get("status"), (rec.get("email") or "").lower()
                if e and isinstance(s, int) and 200 <= s < 300:
                    out.add(e)
    return out


def read(path):
    raw = open(path, encoding="utf-8", errors="replace").read()
    text = re.sub(r"<script.*?</script>|<style.*?</style>", " ", raw, flags=re.S | re.I)
    text = re.sub(r"<[^>]+>", "\n", text)
    return re.sub(r"&nbsp;?", " ", text)


def lines_of(text):
    out = []
    for line in text.split("\n"):
        line = " ".join(line.split())
        if line:
            out.append(line)
    return out


def blocks_of(text):
    """Directory entries are separated by blank lines. Keeping that structure is
    what stops one company's city being read as another's."""
    blocks, current = [], []
    for raw in text.split("\n"):
        line = " ".join(raw.split())
        if line:
            current.append(line)
        elif current:
            blocks.append(current)
            current = []
    if current:
        blocks.append(current)
    return blocks


def block_verdict(block):
    """Cape Town, unstated, or out of town — from the entry's own lines only.

    An out-of-town marker wins a tie: the conservative answer is to reject."""
    best = None
    for j, line in enumerate(block):
        for pattern, kind in ((OUT_TOWN, "out"), (CAPE_TOWN, "cape")):
            m = pattern.search(line)
            if m and (best is None or j < best[0]):
                best = (j, kind, m.group(0))
    if best is None:
        return "unknown", ""
    return best[1], best[2]


def proposals(path):
    blocks = blocks_of(read(path))
    known = already_contacted()
    found, obfuscated = [], set()

    for block in blocks:
        blob = " ".join(block)
        if "[email protected]" in blob or "email-protection" in blob:
            obfuscated.add(path)
        emails = []
        for line in block:
            for email in EMAIL.findall(line):
                email = email.strip(".,;:").lower()
                if not email.endswith(("@example.com", "@sentry.io", "@wixpress.com")):
                    emails.append(email)
        emails = list(dict.fromkeys(emails))
        if not emails:
            continue

        company = ""
        for line in block:
            if (EMAIL.search(line) or len(line) <= 2
                    or any(w in line.lower() for w in SKIP_WORDS)):
                continue
            if COMPANY.match(line) and not line.lower().startswith(
                    ("home", "about", "services", "stage hire", "results", "search")):
                company = line
                break

        verdict, where = block_verdict(block)
        for email in emails:
            found.append((company, email, verdict, where))

    return found, known, obfuscated


def main():
    paths = sys.argv[1:]
    if not paths:
        os.makedirs(LEADS, exist_ok=True)
        paths = [os.path.join(LEADS, f) for f in sorted(os.listdir(LEADS))
                 if f.lower().endswith((".txt", ".html", ".htm"))]
    if not paths:
        print("Nothing to read. Put a saved page or pasted results in "
              "outreach/rfq/leads/ and run again.")
        return

    total, rejected, unstated = 0, 0, 0
    for path in paths:
        rows, known, obfuscated = proposals(path)
        print("== %s" % os.path.basename(path))
        if not rows:
            print("   no addresses found")
            if obfuscated:
                print("   addresses are Cloudflare-obfuscated ([email protected]) — open the page "
                      "and copy them by hand")
            continue
        for company, email, verdict, where in rows:
            if verdict == "out":
                print("   REJECTED — not Cape Town (%s):  %s  %s" % (where, company, email))
                rejected += 1
                continue
            clash = "  !! ALREADY CONTACTED — do not add" if email in known else ""
            note = ("found in %s; confirm the address on the company's own site first"
                    % os.path.basename(path))
            if verdict == "unknown":
                note += ". LOCATION NOT STATED — confirm it is Cape Town before mailing"
                unstated += 1
            print('   ("", "%s", "", "%s", "unverified",' % (company, email))
            print('    "%s"),%s' % (note, clash))
            total += 1
        print()

    print("%d proposed row(s); %d rejected as out of town; %d with no location stated."
          % (total, rejected, unstated))
    print("Cape Town only: a rejected lead is not proposed at all.")
    print("None is `ready`: a directory page is evidence, not proof.")
    print("Check each against the company's own site, then set the status to `ready`.")
    print("The no-double-contact check has already been applied above.")


if __name__ == "__main__":
    main()
