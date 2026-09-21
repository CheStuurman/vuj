#!/usr/bin/env python3
"""Dependency-free PDF writer for the plan documents.

Usage: python3 _md2pdf.py input.md output.pdf

Renders # ## ### headings, paragraphs, - bullets, --- rules and | tables |.
Body text is set in Helvetica with bold and italic runs preserved; tables are
set in Courier with a ruled grid. No third-party libraries, no browser.
"""
import os
import re
import sys

PAGE_W, PAGE_H = 595.28, 841.89  # A4, points
MARGIN = 42.0
BOTTOM = 58.0

# Standard Helvetica AFM widths, per 1000 units of font size.
WIDTHS = {
    " ": 278, "!": 278, '"': 355, "#": 556, "$": 556, "%": 889, "&": 667,
    "'": 191, "(": 333, ")": 333, "*": 389, "+": 584, ",": 278, "-": 333,
    ".": 278, "/": 278, ":": 278, ";": 278, "<": 584, "=": 584, ">": 584,
    "?": 556, "@": 1015, "[": 278, "\\": 278, "]": 278, "^": 469, "_": 556,
    "`": 333, "{": 334, "|": 260, "}": 334, "~": 584,
    "0": 556, "1": 556, "2": 556, "3": 556, "4": 556, "5": 556, "6": 556,
    "7": 556, "8": 556, "9": 556,
    "A": 667, "B": 667, "C": 722, "D": 722, "E": 667, "F": 611, "G": 778,
    "H": 722, "I": 278, "J": 500, "K": 667, "L": 556, "M": 833, "N": 722,
    "O": 778, "P": 667, "Q": 778, "R": 722, "S": 667, "T": 611, "U": 722,
    "V": 667, "W": 944, "X": 667, "Y": 667, "Z": 611,
    "a": 556, "b": 556, "c": 500, "d": 556, "e": 556, "f": 278, "g": 556,
    "h": 556, "i": 222, "j": 222, "k": 500, "l": 222, "m": 833, "n": 556,
    "o": 556, "p": 556, "q": 556, "r": 333, "s": 500, "t": 278, "u": 556,
    "v": 500, "w": 722, "x": 500, "y": 500, "z": 500,
    "\u2014": 1000, "\u2013": 556, "\u00b7": 278, "\u00d7": 584, "\u00a7": 556,
    "\u2019": 222, "\u201c": 333, "\u201d": 333, "\u2022": 350, "\u00a9": 737,
    "\u00e9": 556, "\u2026": 1000,
}

# WinAnsi byte for characters that fall outside ASCII (PDF strings are Latin-1).
WINANSI = {
    "\u2014": "\x97", "\u2013": "\x96", "\u00b7": "\xb7", "\u00d7": "\xd7",
    "\u00a7": "\xa7", "\u2019": "\x92", "\u201c": "\x93", "\u201d": "\x94",
    "\u2022": "\x95", "\u00a9": "\xa9", "\u00e9": "\xe9", "\u2026": "\x85",
    "\u2248": "\xbb", "\u2192": "->", "\u2265": ">=", "\u2264": "<=",
}

FONTS = {"F1": "Helvetica", "F2": "Helvetica-Bold", "F3": "Helvetica-Oblique",
         "F4": "Courier", "F5": "Courier-Bold"}


def ascii_bytes(text):
    """Map the text to a WinAnsi byte string the base-14 fonts can draw."""
    out = []
    for ch in text:
        if ch in WINANSI:
            out.append(WINANSI[ch])
        elif ord(ch) < 128:
            out.append(ch)
        else:
            out.append("?")
    return "".join(out)


def width(text, size, font="F1"):
    scale = 1.04 if font == "F2" else 1.0
    total = 0.0
    for ch in text:
        total += WIDTHS.get(ch, 556)
    return total * scale / 1000.0 * size


def mono_width(text, size):
    return len(text) * 0.6 * size


def escape(text):
    return (ascii_bytes(text).replace("\\", "\\\\")
            .replace("(", "\\(").replace(")", "\\)"))


def parse_runs(text):
    """Split markdown emphasis into (text, font) runs."""
    pattern = re.compile(r"\*\*(.+?)\*\*|_([^_]+?)_")
    runs = []
    pos = 0
    for match in pattern.finditer(text):
        if match.start() > pos:
            runs.append((text[pos:match.start()], "F1"))
        if match.group(1) is not None:
            runs.append((match.group(1), "F2"))
        else:
            runs.append((match.group(2), "F3"))
        pos = match.end()
    if pos < len(text):
        runs.append((text[pos:], "F1"))
    return [(t, f) for t, f in runs if t]


def wrap_runs(runs, size, max_width):
    """Greedy word wrap across runs; returns lines as lists of runs."""
    lines = []
    current = []
    used = 0.0
    for text, font in runs:
        for word in re.split(r"(\s+)", text):
            if not word:
                continue
            if word.strip() == "":
                if current:
                    current.append((word, font))
                    used += width(word, size, font)
                continue
            word_width = width(word, size, font)
            if current and used + word_width > max_width:
                lines.append(current)
                current = [(word, font)]
                used = word_width
            else:
                current.append((word, font))
                used += word_width
    if current:
        lines.append(current)
    cleaned = []
    for line in lines:
        while line and line[-1][0].strip() == "":
            line.pop()
        if line:
            cleaned.append(line)
    return cleaned


def wrap_mono(text, capacity):
    """Wrap plain text to a fixed character capacity."""
    words = re.split(r"\s+", text.strip())
    lines = []
    current = ""
    for word in words:
        if not word:
            continue
        while len(word) > capacity:
            if current:
                lines.append(current)
                current = ""
            lines.append(word[:capacity])
            word = word[capacity:]
        if not current:
            current = word
        elif len(current) + 1 + len(word) <= capacity:
            current = current + " " + word
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines or [""]


def cells(line):
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [c.strip() for c in line.split("|")]


def is_separator(line):
    return bool(re.fullmatch(r"\|[\s\-:|]+\|", line.strip()))


def render_block(pdf, text, size, leading, indent=0.0, force_font=None):
    """Wrap and draw a paragraph, keeping bold and italic runs."""
    lines = wrap_runs(parse_runs(text), size, PAGE_W - 2 * MARGIN - indent)
    for line in lines:
        pdf.need(leading)
        x = MARGIN + indent
        y = pdf.y - size * 0.86
        for run_text, run_font in line:
            font = force_font or run_font
            pdf.text(x, y, run_text, font, size)
            x += width(run_text, size, font)
        pdf.space(leading)


def render_bullet(pdf, text, size=10.2, leading=13.4):
    lines = wrap_runs(parse_runs(text), size, PAGE_W - 2 * MARGIN - 16)
    for index, line in enumerate(lines):
        pdf.need(leading)
        y = pdf.y - size * 0.86
        if index == 0:
            pdf.text(MARGIN + 3, y, "\u2022", "F1", size)
        x = MARGIN + 14
        for run_text, run_font in line:
            pdf.text(x, y, run_text, run_font, size)
            x += width(run_text, size, run_font)
        pdf.space(leading)
    pdf.space(2)


def render_rule(pdf):
    pdf.space(5)
    pdf.need(8)
    pdf.rule(MARGIN, pdf.y, PAGE_W - MARGIN, pdf.y)
    pdf.space(11)


def render_table(pdf, rows):
    """Draw a markdown table as a ruled Courier grid."""
    columns = max(len(row) for row in rows)
    rows = [row + [""] * (columns - len(row)) for row in rows]
    plain = [[re.sub(r"[*_]", "", cell) for cell in row] for row in rows]
    capacity = 104
    longest = [max(len(row[c]) for row in plain) for c in range(columns)]
    total_length = sum(longest) or 1
    widths = [max(8, int(round(longest[c] * capacity / total_length)))
              for c in range(columns)]
    while sum(widths) > capacity:
        widths[widths.index(max(widths))] -= 1
    while sum(widths) < capacity:
        widths[widths.index(min(widths))] += 1
    size = 8.0
    char = size * 0.6
    leading = 10.0
    for row_index, row in enumerate(plain):
        wrapped = [wrap_mono(row[c], widths[c] - 2) for c in range(columns)]
        height = leading * max(len(item) for item in wrapped) + 5.0
        pdf.need(height + 4)
        top = pdf.y
        if row_index == 0:
            pdf.fill(MARGIN, top - height, capacity * char, height, 0.90)
        x = MARGIN
        for c in range(columns):
            column_width = widths[c] * char
            pdf.box(x, top - height, column_width, height)
            font = "F5" if row_index == 0 else "F4"
            for line_index, line in enumerate(wrapped[c]):
                pdf.text(x + 3, top - 8.5 - line_index * leading, line, font, size)
            x += column_width
        pdf.space(height)
    pdf.space(9)


def convert(markdown, footer):
    pdf = Pdf(footer)
    lines = markdown.split("\n")
    bullets = []
    table = []
    index = 0

    def flush_bullets():
        del bullets[:]
        return None

    while index < len(lines):
        stripped = lines[index].strip()
        if not stripped:
            for item in bullets:
                render_bullet(pdf, item)
            del bullets[:]
            index += 1
            continue
        if stripped.startswith("|") and index + 1 < len(lines) and is_separator(lines[index + 1]):
            for item in bullets:
                render_bullet(pdf, item)
            del bullets[:]
            table = [cells(stripped)]
            index += 2
            while index < len(lines) and lines[index].strip().startswith("|"):
                if not is_separator(lines[index]):
                    table.append(cells(lines[index]))
                index += 1
            render_table(pdf, table)
            continue
        heading = re.match(r"^(#{1,3})\s+(.*)$", stripped)
        if heading:
            for item in bullets:
                render_bullet(pdf, item)
            del bullets[:]
            level = len(heading.group(1))
            text = heading.group(2)
            if level == 1:
                pdf.space(6)
                pdf.need(34)
                render_block(pdf, text, 16.5, 21.0, force_font="F2")
                pdf.space(6)
            elif level == 2:
                pdf.space(9)
                pdf.need(26)
                render_block(pdf, text, 12.5, 16.5, force_font="F2")
                pdf.space(2)
            else:
                pdf.space(5)
                pdf.need(22)
                render_block(pdf, text, 11.0, 15.0, force_font="F2")
                pdf.space(1)
            index += 1
            continue
        if stripped == "---":
            for item in bullets:
                render_bullet(pdf, item)
            del bullets[:]
            render_rule(pdf)
            index += 1
            continue
        bullet = re.match(r"^[-*]\s+(.*)$", stripped)
        if bullet:
            bullets.append(bullet.group(1))
            index += 1
            continue
        for item in bullets:
            render_bullet(pdf, item)
        del bullets[:]
        render_block(pdf, stripped, 10.2, 13.4)
        pdf.space(3)
        index += 1
    for item in bullets:
        render_bullet(pdf, item)
    return pdf


def main():
    source, target = sys.argv[1], sys.argv[2]
    with open(source, encoding="utf-8") as handle:
        markdown = handle.read()
    title = os.path.basename(source)
    for line in markdown.split("\n"):
        if line.startswith("# "):
            title = line[2:].strip()
            break
    pages = convert(markdown, title).finish(target)
    print("wrote %s — %d pages" % (target, pages))


class Pdf:
    """Accumulates page content and writes the PDF on finish."""

    def __init__(self, footer):
        self.footer = footer
        self.pages = []
        self.ops = []
        self.y = PAGE_H - MARGIN

    def new_page(self):
        self.pages.append(self.ops)
        self.ops = []
        self.y = PAGE_H - MARGIN

    def space(self, amount):
        self.y -= amount

    def need(self, height):
        if self.y - height < BOTTOM:
            self.new_page()
            return True
        return False

    def text(self, x, y, text, font="F1", size=10.0, gray=0.0):
        self.ops.append("BT %.3f g /%s %.2f Tf %.2f %.2f Td (%s) Tj ET"
                        % (gray, font, size, x, y, escape(text)))

    def rule(self, x1, y1, x2, y2, weight=0.4, gray=0.65):
        self.ops.append("%.2f G %.2f w %.2f %.2f m %.2f %.2f l S"
                        % (gray, weight, x1, y1, x2, y2))

    def box(self, x, y, w, h, gray=0.72):
        self.ops.append("%.2f G 0.4 w %.2f %.2f %.2f %.2f re S"
                        % (gray, x, y, w, h))

    def fill(self, x, y, w, h, gray=0.92):
        self.ops.append("%.3f g %.2f %.2f %.2f %.2f re f" % (gray, x, y, w, h))

    def finish(self, path):
        if self.ops:
            self.pages.append(self.ops)
            self.ops = []
        total = len(self.pages)
        keys = ["F1", "F2", "F3", "F4", "F5"]
        names = ["Helvetica", "Helvetica-Bold", "Helvetica-Oblique",
                 "Courier", "Courier-Bold"]
        objects = []
        for index, name in enumerate(names):
            objects.append((3 + index,
                            "<< /Type /Font /Subtype /Type1 /BaseFont /%s "
                            "/Encoding /WinAnsiEncoding >>" % name))
        font_res = " ".join("/%s %d 0 R" % (key, 3 + index)
                            for index, key in enumerate(keys))
        objects.append((1, "<< /Type /Catalog /Pages 2 0 R >>"))
        next_id = 8
        page_ids = []
        content_ids = []
        for _ in range(total):
            page_ids.append(next_id)
            content_ids.append(next_id + 1)
            next_id += 2
        kids = " ".join("%d 0 R" % pid for pid in page_ids)
        objects.append((2, "<< /Type /Pages /Count %d /Kids [%s] >>"
                        % (total, kids)))
        for index, ops in enumerate(self.pages):
            footer = "BT 0.45 g /F1 7.5 Tf %.2f 30 Td (%s) Tj ET" % (
                MARGIN, escape(self.footer))
            label = "BT 0.45 g /F1 7.5 Tf %.2f 30 Td (%s) Tj ET" % (
                PAGE_W - MARGIN - 64, escape("Page %d of %d" % (index + 1, total)))
            stream = "\n".join(ops + [footer, label])
            objects.append((page_ids[index],
                            "<< /Type /Page /Parent 2 0 R "
                            "/MediaBox [0 0 %.2f %.2f] /Resources "
                            "<< /Font << %s >> >> /Contents %d 0 R >>"
                            % (PAGE_W, PAGE_H, font_res, content_ids[index])))
            objects.append((content_ids[index], "STREAM", stream))
        out = "%PDF-1.4\n"
        offsets = {}
        for obj in objects:
            number = obj[0]
            offsets[number] = len(out.encode("latin-1"))
            if obj[1] == "STREAM":
                payload = obj[2].encode("latin-1")
                body = "<< /Length %d >>\nstream\n%s\nendstream" % (
                    len(payload), obj[2])
            else:
                body = obj[1]
            out += "%d 0 obj\n%s\nendobj\n" % (number, body)
        start = len(out.encode("latin-1"))
        out += "xref\n0 %d\n0000000000 65535 f \n" % next_id
        for number in range(1, next_id):
            out += "%010d 00000 n \n" % offsets[number]
        out += ("trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n"
                % (next_id, start))
        with open(path, "wb") as handle:
            handle.write(out.encode("latin-1"))
        return total


if __name__ == "__main__":
    main()
