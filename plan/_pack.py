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
import re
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
  a { color: #0f7a45; text-decoration: underline; text-underline-offset: 3px; }
  a:hover { color: #0b5c33; }
  footer a { font-weight: 600; }
  .statement { background: #ffffff; border: 1px solid #cdebd9; border-radius: 8px;
               padding: 6px 24px 18px; }
  .statement p { line-height: 1.65; }
  footer { margin-top: 40px; font-size: 13px; color: #3d6b52; line-height: 1.7; }
</style></head><body><div class="wrap">
<h1>FORMS CLOTHING (PTY) LTD</h1>
<p class="sub">Business plan and application documents &middot; prepared for SEDFA &middot;
Youth Challenge Fund, Blue Channel</p>
"""

FOOTER = """<footer>
  Registration 2024/166584/07 &middot; Director Che Torrez Stuurman-Moses<br>
  Every figure in the plan traces to a quotation in the annexures &mdash;
  see <a href="%ssources.html">sources</a>. The application documents are filed with
  the submission through eThuse.<br>
  Follow the label: <a href="https://www.instagram.com/vujlabel/">instagram.com/vujlabel</a>
</footer>
</div></body></html>
"""


def card(href, title, note, alt=False, download=False):
    return ('<a class="card%s" href="%s"%s>%s<span>%s</span></a>\n'
            % (" alt" if alt else "", href, " download" if download else "", title, note))


def pretty(name):
    stem = name[:-4]
    code, _, rest = stem.partition("-")
    return "<b>%s</b> &mdash; %s" % (code, rest.replace("-", " "))


def listing(folder, heading, prefix=""):
    root = DIST / folder
    if not root.exists():
        return ""
    files = sorted(root.glob("*.pdf"))
    if not files:
        return ""
    rows = "".join('<li><a href="%s%s/%s" download>%s</a></li>\n'
                   % (prefix, folder, p.name, pretty(p.name))
                   for p in files)
    return "<h2>%s</h2>\n<ul>%s</ul>\n" % (heading, rows)


def index_html(prefix=""):
    parts = [HEAD]
    parts.append('<h2>Founder&rsquo;s statement</h2>\n')
    parts.append(card(prefix + "founder.html", "Founder's statement",
                      "Why this business, what is already in place, and what the money does."))
    parts.append("<h2>The plan</h2>\n")
    parts.append(card(prefix + FILES[0], "Business plan &mdash; PDF",
                      "The document to read or print."))
    parts.append(card(prefix + FILES[1], "Business plan &mdash; BROWSABLE",
                      "The same plan as a web page, with the tables and figures.", alt=True))
    parts.append(card(prefix + FILES[2], "Business plan &mdash; DOCX",
                      "Word format, if you prefer to work in the document.", alt=True))
    parts.append("<h2>The director</h2>\n")
    parts.append(card(prefix + "cv.html", "Curriculum vitae",
                      "Che Torrez Stuurman-Moses — training, software, skills and experience.", alt=True))
    parts.append("<h2>Risk and management</h2>\n")
    parts.append(card(prefix + "management.html", "Management",
                      "Who runs the business, the one drawing it takes, and where each requirement "
                      "of the plan is met."))
    parts.append(card(prefix + "risks.html", "Risks and how they are controlled",
                      "Each risk, and the mechanism in the plan that answers it.", alt=True))
    parts.append("<h2>Financial statements</h2>\n")
    parts.append(card(prefix + "balance.html", "Balance sheet",
                      "Projected at each drawdown and at the end of year 1."))
    parts.append(card(prefix + "pnl.html", "Profit and loss",
                      "Five years, on the same basis as the cash flow.", alt=True))
    parts.append(card(prefix + "loan.html", "Loan breakdown and terms",
                      "The loan and grant split, the terms, the moratorium accrual and the "
                      "full 54-instalment schedule, on one page.", alt=True))
    parts.append("<h2>Sections as PDFs &mdash; click to download</h2>\n<ul>\n")
    for anchor, heading, *_ in proposal_sections():
        parts.append('<li><a href="%spdf/%s.pdf" download>%s</a></li>\n' % (prefix, anchor, heading))
    parts.append("</ul>\n")
    parts.append("<h2>Evidence</h2>\n")
    parts.append(card(prefix + "sources.html", "Sources of the figures",
                      "Where every number comes from, and when each document was issued.", alt=True))
    parts.append(listing("annexures", "Annexures &mdash; A to G", prefix))
    parts.append(listing("particulars", "Particulars &mdash; P1 to P11", prefix))
    parts.append(FOOTER % prefix)
    return "".join(parts)


def proposal_sections():
    """The reading sections of the proposal: anchor, heading, HTML, and the
    markdown they came from, so each can be rendered as a PDF of its own."""
    plan_text = (PLAN / "07-business-plan.md").read_text(encoding="utf-8")

    def from_plan(start, end):
        raw = plan_text[plan_text.index(start):plan_text.index(end)]
        return md_to_html(raw), raw

    def from_markdown(name):
        body = (PLAN / name).read_text(encoding="utf-8")
        raw = "\n".join(line for line in body.splitlines() if not line.startswith("# "))
        return md_to_html(raw), raw

    statement_html, statement_md = from_markdown("FOUNDER.md")
    cv_html, cv_md = from_markdown("CV.md")
    sources_html_body, sources_md = from_markdown("SOURCES.md")
    management = from_plan("## 12. MANAGEMENT", "---\n\n## RULINGS CARRIED IN THIS VERSION")
    risks = from_plan("## 11. RISKS AND HOW THEY ARE CONTROLLED", "## 12. MANAGEMENT")
    balance = from_plan("### 5.2 The balance sheet", "### 5.3 The projected profit and loss")
    pnl = from_plan("### 5.3 The projected profit and loss", "---\n\n## 6. RETURNS PROVISION")
    loan = (md_to_html(plan_text[plan_text.index("### 1.4 Loan and grant split"):
                                 plan_text.index("### 1.6 Use of the full facility")]
                       + plan_text[plan_text.index("## 3. REPAYMENT"):
                                   plan_text.index("## 4. ONLINE UNIT ECONOMICS")]),
            plan_text[plan_text.index("### 1.4 Loan and grant split"):
                      plan_text.index("### 1.6 Use of the full facility")]
            + plan_text[plan_text.index("## 3. REPAYMENT"):
                        plan_text.index("## 4. ONLINE UNIT ECONOMICS")])

    return [
        ("statement", "Founder's statement", statement_html, statement_md),
        ("cv", "Curriculum vitae", cv_html, cv_md),
        ("management", "Management", management[0], management[1]),
        ("risks", "Risks and how they are controlled", risks[0], risks[1]),
        ("balance", "Balance sheet", balance[0], balance[1]),
        ("pnl", "Profit and loss", pnl[0], pnl[1]),
        ("loan", "Loan breakdown and terms", loan[0], loan[1]),
        ("sources", "Sources of the figures", sources_html_body, sources_md),
    ]


def proposal_html(prefix=""):
    """One self-contained file: every narrative page inline, nothing external.

    Opens by double-clicking from any folder, from a zip, or from any static
    host. The only things it links out to are the plan files and the annexures,
    which travel beside it in the package.
    """
    text = (PLAN / "07-business-plan.md").read_text(encoding="utf-8")

    def block(start, end):
        return md_to_html(text[text.index(start):text.index(end)])

    def markdown(name):
        body = (PLAN / name).read_text(encoding="utf-8")
        return md_to_html("\n".join(line for line in body.splitlines()
                                    if not line.startswith("# ")))

    sections = proposal_sections()

    parts = [HEAD]
    parts.append("<h2>Contents</h2>\n<ul>\n")
    parts.append('<li><a href="#documents">The plan and the annexures &mdash; to read or download</a></li>\n')
    for anchor, heading, *_ in sections:
        parts.append('<li><a href="#%s">%s</a></li>\n' % (anchor, heading))
    parts.append("</ul>\n")

    # Everything clickable comes first: the plan itself and every attachment,
    # before the reading sections.
    parts.append('<h2 id="documents">The plan and the annexures</h2>\n')
    parts.append(card(prefix + FILES[0], "Business plan &mdash; PDF",
                      "Opens or downloads immediately.", download=True))
    parts.append(card(prefix + FILES[1], "Business plan &mdash; BROWSABLE",
                      "The same plan as a web page.", alt=True))
    parts.append(card(prefix + FILES[2], "Business plan &mdash; DOCX",
                      "Word format, if you prefer to work in the document.", alt=True))
    parts.append(listing("annexures", "Annexures &mdash; A to G", prefix))
    parts.append(listing("particulars", "Particulars &mdash; P1 to P11", prefix))

    for anchor, heading, html, _ in sections:
        parts.append('<h2 id="%s">%s</h2>\n' % (anchor, heading))
        parts.append('<p class="sub">Download this section as a PDF: '
                     '<a href="%spdf/%s.pdf" download>%s.pdf</a></p>\n' % (prefix, anchor, anchor))
        parts.append(html)

    # The sources are inline on this page, so the footer points at the section
    # itself rather than at sources.html — nothing here depends on a second file.
    parts.append((FOOTER % "#").replace('href="#sources.html"', 'href="#sources"'))
    return "".join(parts)


def sources_html():
    body = (PLAN / "SOURCES.md").read_text(encoding="utf-8")
    return (HEAD + '<h2>Sources</h2>\n' + md_to_html(body) + FOOTER)


MD_LINK = re.compile(r"\[([^\]]+)\]\((https?://[^)\s]+)\)")
BARE_URL = re.compile(r"(?<![\w/\"'=])(https?://[^\s<>\"\)]+)")
EMAIL = re.compile(r"(?<![\w./])([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})")


def inline(text):
    """Bold, markdown links, bare URLs and email addresses — all clickable."""
    links = []

    def stash(match):
        links.append((match.group(1), match.group(2)))
        return "\ue000%d\ue001" % (len(links) - 1)

    text = MD_LINK.sub(stash, text)
    text = BARE_URL.sub(lambda m: '<a href="%s">%s</a>' % (m.group(1), m.group(1)), text)
    text = EMAIL.sub(lambda m: '<a href="mailto:%s">%s</a>' % (m.group(1), m.group(1)), text)
    while "**" in text:
        text = text.replace("**", "<strong>", 1).replace("**", "</strong>", 1)
    for index, (label, href) in enumerate(links):
        text = text.replace("\ue000%d\ue001" % index,
                            '<a href="%s">%s</a>' % (href, label))
    return text


def md_to_html(body):
    """A small renderer: headings, tables, bold, bullet lists, paragraphs."""
    out, rows, bullets = [], [], []
    in_table, in_list = False, False

    def close():
        nonlocal in_table, in_list
        if in_table:
            out.append("</tbody></table>\n")
            rows.clear()
            in_table = False
        if in_list:
            out.append("</ul>\n")
            bullets.clear()
            in_list = False

    for raw in body.splitlines():
        line = raw.rstrip()
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip("|").split("|")]
            if all(set(c) <= set("-: ") for c in cells):
                continue
            if not in_table:
                close()
                out.append('<table><thead><tr>'
                           + "".join("<th>%s</th>" % inline(c) for c in cells)
                           + "</tr></thead><tbody>\n")
                in_table = True
            else:
                out.append("<tr>" + "".join("<td>%s</td>" % inline(c) for c in cells)
                           + "</tr>\n")
            continue
        if line.startswith("- "):
            if not in_list:
                close()
                out.append("<ul>\n")
                in_list = True
            bullets.append(line[2:])
            out.append("<li>%s</li>\n" % inline(line[2:]))
            continue
        if line.startswith("#"):
            close()
            level = min(3, len(line) - len(line.lstrip("#")))
            out.append("<h%d>%s</h%d>\n" % (level, inline(line.lstrip("# ")), level))
            continue
        if not line:
            close()
            continue
        close()
        out.append("<p>%s</p>\n" % inline(line))
    close()
    return "".join(out)


def page_from(filename, heading):
    body = (PLAN / filename).read_text(encoding="utf-8")
    return HEAD + "<h2>%s</h2>\n" % heading + md_to_html(body) + FOOTER


def founder_html():
    return page_from("FOUNDER.md", "Founder's statement")


def cv_html():
    return page_from("CV.md", "Curriculum vitae")


def director_html():
    return page_from("DIRECTOR.md", "The director")


def risks_html():
    return section_from("## 11. RISKS AND HOW THEY ARE CONTROLLED",
                        "## 12. MANAGEMENT",
                        "Risks and how they are controlled",
                        "Each risk, and the mechanism in the plan that answers it. Every control is a "
                        "figure footed elsewhere in the plan, and the references say where. From chapter 11.")


def management_html():
    return section_from("## 12. MANAGEMENT",
                        "---\n\n## RULINGS CARRIED IN THIS VERSION",
                        "Management",
                        "Who runs the business, and the one drawing it takes. From chapter 12; the "
                        "curriculum vitae is filed as particular P11.")


def section_from(start, end, heading, note):
    text = (PLAN / "07-business-plan.md").read_text(encoding="utf-8")
    chunk = text[text.index(start):text.index(end)]
    return (HEAD + "<h2>%s</h2>\n<p class=\"sub\">%s</p>\n" % (heading, note)
            + md_to_html(chunk) + FOOTER)


def balance_html():
    return section_from("### 5.2 The balance sheet",
                        "### 5.3 The projected profit and loss",
                        "Balance sheet",
                        "Projected at each drawdown and at the end of year 1, from 5.2 of the plan. "
                        "The workings are at plan/_balance.py and reconcile to the rows at 2.1.")


def pnl_html():
    return section_from("### 5.3 The projected profit and loss",
                        "---\n\n## 6. RETURNS PROVISION",
                        "Profit and loss",
                        "Five years, on the same basis as the cash flow, from 5.3 of the plan. "
                        "The workings are at plan/_pnl.py. Profit is stated before tax.")


def loan_html():
    """The loan and repayment blocks of the plan, standalone: 1.4, 1.5 and chapter 3."""
    text = (PLAN / "07-business-plan.md").read_text(encoding="utf-8")
    blocks = []
    for start, end in (("### 1.4 Loan and grant split", "### 1.6 Use of the full facility"),
                       ("## 3. REPAYMENT", "## 4. ONLINE UNIT ECONOMICS")):
        chunk = text[text.index(start):text.index(end)]
        blocks.append(md_to_html(chunk))
    note = ("<p class=\"sub\">The whole of the repayment position — the loan and grant split, "
            "the terms, the moratorium accrual and the full 54-instalment schedule. "
            "The same figures appear in the plan at 1.4, 1.5 and chapter 3, which stays as it is.</p>\n")
    return (HEAD + "<h2>Loan breakdown and terms</h2>\n" + note
            + "".join(blocks) + FOOTER)



READ_ME = """FORMS CLOTHING (PTY) LTD — business plan and application documents
Registration 2024/166584/07 · Director Che Torrez Stuurman-Moses

Open index.html in this folder. It links to the plan in three formats, to a
sources sheet showing where every figure comes from, and to each annexure and
particular document. Nothing here needs an internet connection.
"""


def pdf_pack():
    """A zip of nothing but PDFs — no HTML at all, flat enough for any device.

    Numbers put the plan and its sections in reading order ahead of the
    annexures and the particulars, which keep their exhibit names.
    """
    folder = "FORMS-CLOTHING-pdfs"
    out = PLAN / "export" / (folder + ".zip")
    titles = {
        "statement": "01-founder-statement.pdf",
        "cv": "02-curriculum-vitae.pdf",
        "management": "03-management.pdf",
        "risks": "04-risks-and-how-they-are-controlled.pdf",
        "balance": "05-balance-sheet.pdf",
        "pnl": "06-profit-and-loss.pdf",
        "loan": "07-loan-terms-and-schedule.pdf",
        "sources": "08-sources-of-the-figures.pdf",
    }
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.write(EXPORT / FILES[0], folder + "/00-business-plan.pdf")
        for anchor, _, _, _ in proposal_sections():
            path = DIST / "pdf" / (anchor + ".pdf")
            if path.exists():
                archive.write(path, "%s/%s" % (folder, titles[anchor]))
        for group in ("annexures", "particulars"):
            for path in sorted((DIST / group).glob("*.pdf")):
                archive.write(path, "%s/%s/%s" % (folder, group, path.name))
    with zipfile.ZipFile(out) as archive:
        count = len(archive.namelist())
    print("pdf pack: %s (%.1f MB, %d files)"
          % (out, out.stat().st_size / 1024 / 1024, count))
    return out


def main():
    import subprocess
    import sys
    import tempfile

    missing = [name for name in FILES if not (EXPORT / name).exists()]
    if missing:
        raise SystemExit("run ./render.sh first — missing: " + ", ".join(missing))
    DIST.mkdir(exist_ok=True)
    for name in FILES:
        shutil.copy2(EXPORT / name, DIST / name)
    subprocess.run([sys.executable, str(PLAN / "_annex.py")], check=False)
    # The pack index, trimmed: everything clickable, no narrative in line.
    (DIST / "index.html").write_text(index_html(), encoding="utf-8")
    (DIST / "funding-proposal.html").write_text(index_html(), encoding="utf-8")
    proposal = DIST / "funding-proposal"
    proposal.mkdir(exist_ok=True)
    (proposal / "index.html").write_text(index_html(prefix="../"), encoding="utf-8")
    # And the all-in-one, kept beside it for the case where one file is sent alone.
    (DIST / "funding-proposal-single-file.html").write_text(proposal_html(), encoding="utf-8")
    (DIST / "funding-proposal-index.html").unlink(missing_ok=True)
    (DIST / "founder.html").write_text(founder_html(), encoding="utf-8")
    (DIST / "cv.html").write_text(cv_html(), encoding="utf-8")
    (DIST / "director.html").write_text(director_html(), encoding="utf-8")
    (DIST / "loan.html").write_text(loan_html(), encoding="utf-8")
    (DIST / "balance.html").write_text(balance_html(), encoding="utf-8")
    (DIST / "pnl.html").write_text(pnl_html(), encoding="utf-8")
    (DIST / "risks.html").write_text(risks_html(), encoding="utf-8")
    (DIST / "management.html").write_text(management_html(), encoding="utf-8")
    for retired in ("director.html",):
        (DIST / retired).unlink(missing_ok=True)
    (DIST / "sources.html").write_text(sources_html(), encoding="utf-8")
    (DIST / "READ-ME-FIRST.txt").write_text(READ_ME, encoding="utf-8")
    # A PDF of every reading section, so each can be downloaded on its own.
    pdf_dir = DIST / "pdf"
    pdf_dir.mkdir(exist_ok=True)
    for anchor, heading, _, raw in proposal_sections():
        source = pathlib.Path(tempfile.gettempdir()) / ("section-%s.md" % anchor)
        source.write_text("# %s\n\n%s" % (heading, raw), encoding="utf-8")
        result = subprocess.run([sys.executable, str(PLAN / "_md2pdf.py"),
                                 str(source), str(pdf_dir / (anchor + ".pdf"))],
                                capture_output=True, text=True)
        if result.returncode != 0:
            print("section PDF failed for", anchor, (result.stderr or "")[:120])
    print("section PDFs:", sum(1 for p in pdf_dir.glob("*.pdf")), "in", pdf_dir)
    pdf_pack()

    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(DIST.rglob("*")):
            if path.is_file():
                archive.write(path, FOLDER + "/" + str(path.relative_to(DIST)))
    size = ZIP.stat().st_size / 1024 / 1024
    files = sum(1 for p in DIST.rglob("*") if p.is_file())
    print("packed %s (%.1f MB, %d files) — open %s" % (ZIP, size, files, DIST / "index.html"))


if __name__ == "__main__":
    main()
