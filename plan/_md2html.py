#!/usr/bin/env python3
"""Minimal Markdown -> HTML converter for the plan documents. No dependencies.

Usage: python3 _md2html.py input.md output.html
Supports: # ## ### headings, paragraphs, - bullets, --- rules,
| tables | with a separator row, **bold** and _italic_.
"""
import html
import os
import re
import sys

CSS = """@page { size: A4; margin: 18mm 16mm; }
body { font-family: Helvetica, Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #111; }
h1 { font-size: 17pt; margin: 18pt 0 8pt; }
h2 { font-size: 13pt; margin: 14pt 0 6pt; }
h3 { font-size: 11.5pt; margin: 12pt 0 4pt; }
p { margin: 0 0 7pt; }
table { border-collapse: collapse; width: 100%; margin: 4pt 0 10pt; font-size: 9.5pt; }
th, td { border: 0.5pt solid #999; padding: 3pt 5pt; text-align: left; vertical-align: top; }
th { background: #eeeeee; }
ul { margin: 0 0 8pt 16pt; }
li { margin-bottom: 3pt; }
hr { border: none; border-top: 0.5pt solid #bbbbbb; margin: 12pt 0; }"""


def inline(text):
    text = html.escape(text, quote=False)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\w)_(.+?)_(?!\w)", r"<em>\1</em>", text)
    return text


def cells(line):
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [c.strip() for c in line.split("|")]


def is_separator(line):
    return bool(re.fullmatch(r"\|[\s\-:|]+\|", line.strip()))


def convert(text, title):
    out = []
    lines = text.split("\n")
    i = 0
    in_list = False

    def close_list():
        nonlocal in_list
        if in_list:
            out.append("</ul>")
            in_list = False

    while i < len(lines):
        stripped = lines[i].strip()
        if not stripped:
            close_list()
            i += 1
            continue
        if stripped == "---":
            close_list()
            out.append("<hr>")
            i += 1
            continue
        if stripped.startswith("|") and i + 1 < len(lines) and is_separator(lines[i + 1]):
            close_list()
            out.append("<table>")
            out.append("<tr>" + "".join("<th>%s</th>" % inline(c) for c in cells(stripped)) + "</tr>")
            i += 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                if not is_separator(lines[i]):
                    row = "".join("<td>%s</td>" % inline(c) for c in cells(lines[i]))
                    out.append("<tr>" + row + "</tr>")
                i += 1
            out.append("</table>")
            continue
        heading = re.match(r"^(#{1,3})\s+(.*)$", stripped)
        if heading:
            close_list()
            level = len(heading.group(1))
            out.append("<h%d>%s</h%d>" % (level, inline(heading.group(2)), level))
            i += 1
            continue
        bullet = re.match(r"^[-*]\s+(.*)$", stripped)
        if bullet:
            if not in_list:
                out.append("<ul>")
                in_list = True
            out.append("<li>%s</li>" % inline(bullet.group(1)))
            i += 1
            continue
        close_list()
        out.append("<p>%s</p>" % inline(stripped))
        i += 1

    close_list()
    return (
        '<!DOCTYPE html>\n<html><head><meta charset="utf-8">'
        "<title>%s</title><style>%s</style></head><body>\n%s\n</body></html>\n"
        % (html.escape(title), CSS, "\n".join(out))
    )


def main():
    source, target = sys.argv[1], sys.argv[2]
    with open(source, encoding="utf-8") as handle:
        text = handle.read()
    title = os.path.basename(source)
    for line in text.split("\n"):
        if line.startswith("# "):
            title = line[2:].strip()
            break
    with open(target, "w", encoding="utf-8") as handle:
        handle.write(convert(text, title))
    print("wrote %s" % target)


if __name__ == "__main__":
    main()
