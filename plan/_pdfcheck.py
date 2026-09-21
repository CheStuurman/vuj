#!/usr/bin/env python3
"""Inspect a PDF: page objects, producer, and whether given figures appear.

Usage: python3 _pdfcheck.py file.pdf "1,550,198.87" "135,301.12" ...
"""
import re
import sys
import zlib


def main():
    path = sys.argv[1]
    needles = sys.argv[2:]
    data = open(path, "rb").read()
    print("file      : %s" % path)
    print("bytes     : %d" % len(data))
    print("header    : %s" % data[:8].decode("latin-1", "replace").strip())
    print("pages     : %d (/Type/Page)  %d (/Type /Page )"
          % (len(re.findall(rb"/Type\s*/Page[^s]", data)),
             len(re.findall(rb"/Type /Page ", data))))
    for key in (b"/Producer", b"/Creator", b"/Title"):
        found = re.findall(key + rb"\s*\((.*?)\)", data, re.S)
        if found:
            print("%-10s: %s" % (key.decode(), found[0][:120].decode("latin-1", "replace")))
    text = b""
    streams = re.findall(rb"stream\r?\n(.*?)\r?\nendstream", data, re.S)
    for chunk in streams:
        try:
            text += zlib.decompress(chunk)
        except Exception:
            text += chunk
    print("streams   : %d, decoded bytes %d" % (len(streams), len(text)))
    flat = re.sub(rb"\s+", b" ", text)
    for needle in needles:
        target = needle.encode("latin-1")
        print("contains %-14s: %s" % (needle, target in text or target in flat))


if __name__ == "__main__":
    main()
