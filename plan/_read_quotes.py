#!/usr/bin/env python3
"""Read the supplier quotes and check the plan's figures against them.

Extracts the text of every PDF under ~/Desktop/LATEST into /tmp/extract,
then prints the rand amounts it finds in each document and every line
mentioning a deposit (the R-14 question).

pypdf lives in /tmp so nothing is installed system-wide:
    python3 -m pip install --target=/tmp/pdflib pypdf cryptography
"""
import pathlib
import re
import sys

sys.path.insert(0, "/tmp/pdflib")
try:
    from pypdf import PdfReader
except ImportError:
    raise SystemExit("run: python3 -m pip install --target=/tmp/pdflib pypdf cryptography")

SRC = pathlib.Path("/Users/user/Desktop/LATEST")
OUT = pathlib.Path("/tmp/extract")
AMOUNT = re.compile(r"R\s?[0-9][0-9 ,]*(?:\.[0-9]{2})?")


def extract():
    OUT.mkdir(exist_ok=True)
    for pdf in sorted(SRC.rglob("*.pdf")):
        status, text, pages = "ok", "", 0
        try:
            reader = PdfReader(str(pdf))
            if reader.is_encrypted:
                try:
                    reader.decrypt("")
                    status = "decrypted with blank password"
                except Exception as exc:
                    status = "ENCRYPTED (%s)" % exc
            pages = len(reader.pages)
            text = "\n".join((page.extract_text() or "") for page in reader.pages)
        except Exception as exc:
            status = "FAILED (%s)" % exc
        name = str(pdf.relative_to(SRC)).replace("/", "__")
        (OUT / (name + ".txt")).write_text(text, encoding="utf-8")
        print("%-58s p=%-3d chars=%-6d %s"
              % (str(pdf.relative_to(SRC))[:56], pages, len(text), status))


def amounts():
    print("\n== rand amounts per document ==")
    for txt in sorted(OUT.glob("*.txt")):
        body = txt.read_text(encoding="utf-8")
        found = [a for a in dict.fromkeys(AMOUNT.findall(body))
                 if len(re.sub(r"[^0-9]", "", a)) >= 4]
        if found:
            print("-- %s" % txt.stem[:72])
            print("   " + " | ".join(found[-12:]))


def deposits():
    print("\n== lines mentioning a deposit ==")
    for txt in sorted(OUT.glob("*.txt")):
        for line in txt.read_text(encoding="utf-8").splitlines():
            if "deposit" in line.lower():
                print("%-44s %s" % (txt.stem[:42], line.strip()[:110]))


if __name__ == "__main__":
    extract()
    amounts()
    deposits()
