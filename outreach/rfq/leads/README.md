# Leads — drop saved pages or pasted results here

The cold search cannot run from this machine: every search engine blocks the
fetch tool, Yellow Pages returns an empty body, and the SA event portals are
parked domains. So the searching happens in your browser, and this folder is
where the results land.

## How

1. Search for what a section needs — `../SOURCING.md` has the terms that work.
2. Save the results page, or copy and paste the text, into this folder as a
   `.txt` or `.html` file. Any name.
3. Run:

```
python3 outreach/rfq/import-leads.py
```

It prints proposed rows formatted for `directory.py`, applies the
no-company-contacted-twice rule to each one, and flags any address that appears
in an old send log as **already contacted**.

## Two rules it keeps

- **Nothing comes out `ready`.** An address on a directory page is evidence, not
  proof. Move a row to `ready` only once the address appears on the company's
  own site.
- **It never edits `directory.py`.** You paste the rows in, so a bad scrape
  cannot silently enter the pack.

Cloudflare-protected addresses show as `[email protected]` in the saved HTML.
Those are not readable by script — open the page and copy them by hand.
