#!/usr/bin/env python3
"""Build the submission-format plan (07) from the review copy (06).

- drops the review-copy preamble
- adds the BUSINESS PLAN title block (registration and director)
- turns chapters into uppercase chapter headings and subsections into h3
- removes the "12 / G1" chapter (it becomes a line in Status)
- leaves chapter 11 as an explicit placeholder
"""
import sys

SRC = "06-business-plan-review-copy.md"
DST = "07-business-plan.md"

TITLE = """# BUSINESS PLAN — FORMS CLOTHING (PTY) LTD

**Registration 2024/166584/07** · Director Che Torrez Stuurman-Moses

---

"""

RENAMES = {
    "Exhibits": "Exhibits held on file",
}

REPLACEMENTS = [
    (
        "# 1. Funding request",
        "# 1. Initial funding request",
    ),
    (
        "## 1.1 The request",
        "## 1.1 Allocation",
    ),
    (
        "| Use of the initial request | Amount |",
        "| Expense | Initial |",
    ),
    (
        "# 11.\n\nSection 11 has not been confirmed — whether the current plan carries a section 11 is still to be checked. Nothing in this restructure depends on it.",
        "# 11. TO BE SUPPLIED\n\nChapter 11 is outstanding. Paste it here and it drops into place — nothing in this restructure depends on it.",
    ),
    (
        "# Review and export",
        "# Status",
    ),
    (
        "What is open is listed above — three numbers (X, Y, the talent deposit) and two document items (§11 and §12/G1). On your confirmation this document exports to DOCX and PDF for submission.",
        "Open: three numbers — X, Y and the talent deposit — and three document items: chapter 11, the G1 annexure and the revised buyer's showcase quote (CP1). Edit this file and it re-renders to HTML, DOCX and PDF.",
    ),
]


def main():
    with open(SRC, encoding="utf-8") as handle:
        lines = handle.read().split("\n")

    # start after the first horizontal rule (drops the review-copy preamble)
    start = 0
    for index, line in enumerate(lines):
        if line.strip() == "---":
            start = index + 1
            break
    body = lines[start:]

    # drop the "12 / G1" chapter entirely
    kept = []
    index = 0
    while index < len(body):
        if body[index].startswith("# 12"):
            index += 1
            while index < len(body) and not body[index].startswith("# "):
                index += 1
            continue
        kept.append(body[index])
        index += 1

    text = "\n".join(kept)
    for old, new in REPLACEMENTS:
        if old not in text:
            sys.stderr.write("MISSING: %s\n" % old.split("\n")[0])
        text = text.replace(old, new)

    out = []
    for line in text.split("\n"):
        if line.startswith("# "):
            title = line[2:].strip()
            title = RENAMES.get(title, title)
            out.append("## " + title.upper())
        elif line.startswith("## "):
            out.append("### " + line[3:].strip())
        else:
            out.append(line)

    document = TITLE + "\n".join(out).lstrip("\n")
    if not document.endswith("\n"):
        document += "\n"
    with open(DST, "w", encoding="utf-8") as handle:
        handle.write(document)
    print("wrote %s (%d lines)" % (DST, document.count("\n")))


if __name__ == "__main__":
    main()
