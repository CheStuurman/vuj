#!/usr/bin/env python3
"""Build the sendable package: dist/ plus a zip a funder can unzip and browse.

Run:  python3 plan/_pack.py
Out:  plan/dist/                                (open index.html)
      plan/export/FORMS-CLOTHING-business-plan-package.zip

The package carries the plan only — PDF, browsable HTML and DOCX. The
application documents (IDs, CIPC, bank statements, quotations) go to SEDFA
through eThuse; the exhibits are supplied separately.
"""
import pathlib
import shutil
import zipfile

PLAN = pathlib.Path(__file__).resolve().parent
EXPORT = PLAN / "export"
DIST = PLAN / "dist"
FOLDER = "FORMS-CLOTHING-business-plan"

HTML = "FORMS-CLOTHING-business-plan.html"
PDF = "FORMS-CLOTHING-business-plan.pdf"
DOCX = "FORMS-CLOTHING-business-plan.docx"
FILES = (PDF, HTML, DOCX)
ZIP = EXPORT / (FOLDER + "-package.zip")

HEAD = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>FORMS CLOTHING (PTY) LTD — business plan and application</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin: 0; padding: 48px 24px; background: #f4fbf7; color: #0b3d22;
         font-family: -apple-system, Helvetica, Arial, sans-serif; }
  .wrap { max-width: 700px; margin: 0 auto; }
  h1 { font-size: 20px; letter-spacing: .06em; text-transform: uppercase; margin: 0 0 6px; }
  h2 { font-size: 13px; letter-spacing: .12em; text-transform: uppercase;
       color: #3d6b52; margin: 38px 0 10px; border-bottom: 1px solid #cdebd9; padding-bottom: 6px; }
  .sub { color: #3d6b52; margin: 0 0 28px; font-size: 14px; }
  a.card { display: block; margin: 12px 0; padding: 18px 22px; background: #14663c;
           color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; }
  a.card span { display: block; font-weight: 400; font-size: 13px; margin-top: 4px; color: #d8f3e2; }
  a.card.alt { background: #e3f5ea; color: #0b3d22; }
  a.card.alt span { color: #3d6b52; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { padding: 7px 0; border-bottom: 1px solid #e3f5ea; font-size: 14px; }
  li b { display: inline-block; min-width: 34px; color: #14663c; }
  a { color: #14663c; }
  footer { margin-top: 40px; font-size: 13px; color: #3d6b52; line-height: 1.7; }
</style></head><body><div class="wrap">
<h1>FORMS CLOTHING (PTY) LTD</h1>
<p class="sub">Business plan and application documents &middot; prepared for SEDFA &middot;
Youth Challenge Fund, Blue Channel</p>
"""

FOOTER = """<footer>
  Registration 2024/166584/07 &middot; Director Che Torrez Stuurman-Moses<br>
  Every figure in the plan traces to a quotation in the annexures &mdash;
  see <a href="sources.html">sources</a>. The application documents are filed with
  the submission through eThuse.
</footer>
</div></body></html>
"""


def card(href, title, note, alt=False):
    return ('<a class="card%s" href="%s">%s<span>%s</span></a>\n'
            % (" alt" if alt else "", href, title, note))


def pretty(name):
    stem = name[:-4]
    code, _, rest = stem.partition("-")
    return "<b>%s</b> &mdash; %s" % (code, rest.replace("-", " "))


def listing(folder, heading):
    root = DIST / folder
    if not root.exists():
        return ""
    files = sorted(root.glob("*.pdf"))
    if not files:
        return ""
    rows = "".join('<li><a href="%s/%s">%s</a></li>\n' % (folder, p.name, pretty(p.name))
                   for p in files)
    return "<h2>%s</h2>\n<ul>%s</ul>\n" % (heading, rows)


def index_html():
    parts = [HEAD]
    parts.append("<h2>The plan</h2>\n")
    parts.append(card(FILES[0], "Business plan &mdash; PDF",
                      "The document to read or print. Open this one first."))
    parts.append(card(FILES[1], "Business plan &mdash; browsable",
                      "The same plan as a web page, with the tables and figures.", alt=True))
    parts.append(card(FILES[2], "Business plan &mdash; editable",
                      "Word format, if you prefer to work in the document.", alt=True))
    parts.append(card("sources.html", "Sources of the figures",
                      "Where every number comes from, and when each document was issued.", alt=True))
    parts.append(listing("annexures", "Annexures &mdash; A to G"))
    parts.append(listing("particulars", "Particulars &mdash; P1 to P10"))
    parts.append(FOOTER)
    return "".join(parts)


def sources_html():
    body = (PLAN / "SOURCES.md").read_text(encoding="utf-8")
    escaped = (body.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))
    return (HEAD + '<h2>Sources</h2>\n<pre style="white-space:pre-wrap;font-size:13px;'
            'line-height:1.6;background:#ffffff;padding:20px;border-radius:8px;'
            'border:1px solid #cdebd9">' + escaped + "</pre>\n" + FOOTER)


READ_ME = """FORMS CLOTHING (PTY) LTD — business plan and application documents
Registration 2024/166584/07 · Director Che Torrez Stuurman-Moses

Open index.html in this folder. It links to the plan in three formats, to a
sources sheet showing where every figure comes from, and to each annexure and
particular document. Nothing here needs an internet connection.
"""


def main():
    import subprocess
    import sys

    missing = [name for name in FILES if not (EXPORT / name).exists()]
    if missing:
        raise SystemExit("run ./render.sh first — missing: " + ", ".join(missing))
    DIST.mkdir(exist_ok=True)
    for name in FILES:
        shutil.copy2(EXPORT / name, DIST / name)
    subprocess.run([sys.executable, str(PLAN / "_annex.py")], check=False)
    (DIST / "index.html").write_text(index_html(), encoding="utf-8")
    (DIST / "sources.html").write_text(sources_html(), encoding="utf-8")
    (DIST / "READ-ME-FIRST.txt").write_text(READ_ME, encoding="utf-8")
    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(DIST.rglob("*")):
            if path.is_file():
                archive.write(path, FOLDER + "/" + str(path.relative_to(DIST)))
    size = ZIP.stat().st_size / 1024 / 1024
    files = sum(1 for p in DIST.rglob("*") if p.is_file())
    print("packed %s (%.1f MB, %d files) — open %s" % (ZIP, size, files, DIST / "index.html"))


if __name__ == "__main__":
    main()
