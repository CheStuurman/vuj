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

INDEX = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>FORMS CLOTHING (PTY) LTD — business plan</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin: 0; padding: 48px 24px; background: #f4fbf7; color: #0b3d22;
         font-family: -apple-system, Helvetica, Arial, sans-serif; }
  .wrap { max-width: 640px; margin: 0 auto; }
  h1 { font-size: 20px; letter-spacing: .06em; text-transform: uppercase; margin: 0 0 6px; }
  .sub { color: #3d6b52; margin: 0 0 32px; font-size: 14px; }
  a.card { display: block; margin: 14px 0; padding: 18px 22px; background: #14663c;
           color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; }
  a.card span { display: block; font-weight: 400; font-size: 13px; margin-top: 4px;
                color: #d8f3e2; }
  a.card.alt { background: #e3f5ea; color: #0b3d22; }
  a.card.alt span { color: #3d6b52; }
  footer { margin-top: 36px; font-size: 13px; color: #3d6b52; line-height: 1.6; }
</style></head><body><div class="wrap">
<h1>FORMS CLOTHING (PTY) LTD</h1>
<p class="sub">Business plan · prepared for SEDFA · Youth Challenge Fund, Blue Channel</p>
<a class="card" href="%s">Business plan &mdash; PDF
  <span>The document to read or print. Open this one first.</span></a>
<a class="card alt" href="%s">Business plan &mdash; browsable
  <span>The same plan as a web page, with the tables and figures.</span></a>
<a class="card alt" href="%s">Business plan &mdash; editable
  <span>Word format, if you prefer to work in the document.</span></a>
<footer>
  Registration 2024/166584/07 &middot; Director Che Torrez Stuurman-Moses<br>
  The application documents &mdash; identity documents, company registration,
  bank statements and the supplier quotations behind every figure &mdash;
  are filed with the submission through eThuse.
</footer>
</div></body></html>
""" % FILES


def main():
    missing = [name for name in FILES if not (EXPORT / name).exists()]
    if missing:
        raise SystemExit("run ./render.sh first — missing: " + ", ".join(missing))
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    for name in FILES:
        shutil.copy2(EXPORT / name, DIST / name)
    (DIST / "index.html").write_text(INDEX, encoding="utf-8")
    (DIST / "READ-ME-FIRST.txt").write_text(
        "FORMS CLOTHING (PTY) LTD — business plan\n"
        "Registration 2024/166584/07 · Director Che Torrez Stuurman-Moses\n"
        "\n"
        "Open index.html in this folder. It links to all three versions of the\n"
        "plan: the PDF to read, the web page to browse, and the Word document.\n"
        "Nothing here needs an internet connection.\n"
        "\n"
        "The application documents — identity documents, company registration,\n"
        "bank statements and the supplier quotations behind every figure — are\n"
        "filed with the submission through eThuse.\n",
        encoding="utf-8",
    )
    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(DIST.iterdir()):
            archive.write(path, FOLDER + "/" + path.name)
    size = ZIP.stat().st_size / 1024
    print("packed %s (%.0f KB) — open %s" % (ZIP, size, DIST / "index.html"))


if __name__ == "__main__":
    main()
