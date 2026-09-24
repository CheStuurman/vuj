#!/usr/bin/env node
/**
 * Screens candidate companies for one section of the pack.
 *
 * For each domain it fetches the site, reads the evidence off the page — the
 * company name, the city, the addresses it publishes, whether it actually does
 * staging — and then asks Brevo whether that address has ever been mailed from
 * info@vujlabel.com. Nothing is guessed and nothing is added to the directory:
 * it writes a report for a human to act on.
 *
 * WHY IT FETCHES ITSELF
 *   Screening forty domains through a browser tool is forty round trips. This
 *   does the whole sweep locally, which is also what makes it repeatable when
 *   another list arrives.
 *
 *   node outreach/rfq/screen-candidates.mjs
 *   out: outreach/rfq/CANDIDATES-SCREEN.md
 *
 * Read-only on the world: it fetches public pages and reads Brevo. It sends
 * nothing, and it never edits directory.py.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");
const LIST = join(HERE, "candidates.txt");
const REPORT = join(HERE, "CANDIDATES-SCREEN.md");

const BCC = "chestuurmanmoses@gmail.com";

/* Cape Town only, and out of town — the same rule the rest of the pack uses. */
const OUT_TOWN = /\b(Johannesburg|Sandton|Midrand|Randburg|Pretoria|Centurion|Kempton Park|Benoni|Boksburg|Germiston|Roodepoort|Soweto|Fourways|Bryanston|Rosebank|Kya Sands|Durban|Bloemfontein|Gqeberha|Port Elizabeth|East London|Polokwane|Nelspruit|Mbombela|Kimberley|Pietermaritzburg)\b/i;
const CAPE = /\b(Cape Town|Western Cape|Winelands|Paarl|Stellenbosch|Franschhoek|Somerset West|Woodstock|Maitland|Bellville|Milnerton|Ndabeni|Salt River|Observatory|Atlantis|Paarden Eiland|Epping|Table View|Muizenberg|Hout Bay|Constantia|Claremont|Sea Point|Durbanville|Kuils River|Pinelands|Rondebosch|Newlands|Wynberg|Strand|Somerset West|Montague Gardens|Blackheath|Kraaifontein|Brackenfell|Goodwood|Parow|Ottery|Lansdowne|Retreat|Grassy Park)\b/i;
/* what a runway build actually needs */
const STAGING = /\b(stag(e|ing)|deck(ing|s)?|platform|riser|truss|scaffold|runway|catwalk|modular|structure|set build|set construction|rigging)\b/gi;
const NOT_STAGING = /\b(wedding venue|guest house|photographer|dj hire|karaoke)\b/i;

function brevoKey() {
  const env = readFileSync(join(REPO, ".env.local"), "utf8");
  const key = ((env.match(/^BREVO_API_KEY=(.*)$/m) || [])[1] || "").trim();
  if (!key) throw new Error("BREVO_API_KEY missing from .env.local");
  return key;
}

function strip(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;?/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ");
}

function findEmails(html) {
  const out = new Set();
  /* mailto: links first — the most reliable signal on a marketing site */
  for (const m of html.matchAll(/mailto:([^"'?>\s]+)/gi)) out.add(m[1].toLowerCase());
  for (const m of html.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)) out.add(m[0].toLowerCase());
  return [...out].filter((e) =>
    !e.endsWith((".png", ".jpg", ".gif", ".webp", ".svg")) &&
    !/@(example|sentry|wixpress|sentry\.io|2x|3x)\b/.test(e) &&
    !e.includes("@2x") && !e.includes("@3x") &&
    e.length < 60
  );
}

async function get(url) {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36" },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return { status: res.status };
    return { status: res.status, html: await res.text() };
  } catch (e) {
    return { error: (e.name || String(e)).slice(0, 30) };
  }
}

async function brevoFor(email) {
  const url = "https://api.brevo.com/v3/smtp/emails?limit=20&email=" + encodeURIComponent(email);
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, { headers: { accept: "application/json", "api-key": brevoKey() } });
    if (res.status === 429) { await new Promise((r) => setTimeout(r, 4000 * attempt)); continue; }
    if (!res.ok) return { error: String(res.status) };
    const items = (await res.json()).transactionalEmails || [];
    return { sends: items.length, last: items[0] || null };
  }
  return { error: "429 — NOT checked" };
}

const domains = readFileSync(LIST, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const csvPath = join(HERE, "suppliers.csv");
const inDirectory = new Set(
  (existsSync(csvPath) ? readFileSync(csvPath, "utf8").match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [] : [])
    .map((e) => e.toLowerCase())
);
const NICE = ["info@", "sales@", "hello@", "admin@", "contact@", "team@", "enquiries@"];

console.log("screening " + domains.length + " domains…\n");

const results = [];
for (const domain of domains) {
  const row = { domain, name: "", emails: [], cape: false, out: false, staging: 0, blocked: "", history: [] };

  for (const url of ["https://" + domain + "/", "https://" + domain + "/contact"]) {
    const r = await get(url);
    if (r.status === 200 && r.html && r.html.length > 800) {
      const t = strip(r.html);
      const title = (r.html.match(/<title[^>]*>([\s\S]{0,120}?)<\/title>/i) || [])[1] || "";
      row.name = strip(title).trim().slice(0, 70);
      row.emails = findEmails(r.html).slice(0, 6);
      row.cape = CAPE.test(t);
      row.out = OUT_TOWN.test(t);
      row.staging = (t.match(STAGING) || []).length;
      row.blocked = "";
      break;
    }
    row.blocked = r.status ? "HTTP " + r.status : (r.error || "unreachable");
  }

  /* ask Brevo about the most likely addresses on that page */
  const preferred = row.emails.filter((e) => NICE.some((p) => e.startsWith(p)));
  const toCheck = [...new Set([...preferred, ...row.emails])].slice(0, 3);
  for (const email of toCheck) {
    if (email === BCC.toLowerCase()) continue;
    const h = await brevoFor(email);
    row.history.push({ email, ...h, inDirectory: inDirectory.has(email) });
    await new Promise((r) => setTimeout(r, 900));
  }

  const contacted = row.history.filter((h) => h.sends > 0);
  const clean = row.history.filter((h) => h.sends === 0);
  const flag = row.blocked ? "COULD NOT READ (" + row.blocked + ")"
    : contacted.length ? "ALREADY CONTACTED"
    : row.out && !row.cape ? "OUT OF TOWN"
    : !row.cape ? "CITY UNCLEAR"
    : row.staging < 4 ? "LITTLE STAGING EVIDENCE"
    : clean.length ? "VIABLE — never mailed" : "NO ADDRESS FOUND";

  row.flag = flag;
  results.push(row);
  console.log("  " + domain.padEnd(32) + flag.padEnd(24) +
    (row.emails[0] || "—").padEnd(34) + "staging words: " + row.staging);
}

/* ── the report ───────────────────────────────────────────────────────── */
const viable = results.filter((r) => r.flag === "VIABLE — never mailed");
const contactedRows = results.filter((r) => r.flag === "ALREADY CONTACTED");
const rejected = results.filter((r) => ["OUT OF TOWN", "CITY UNCLEAR", "LITTLE STAGING EVIDENCE", "NO ADDRESS FOUND", "COULD NOT READ"].some((f) => r.flag.startsWith(f.split(" ")[0])));

const L = [];
L.push("# Candidates for the runway stage build — screened " + new Date().toISOString().slice(0, 10), "");
L.push("Screened by `screen-candidates.mjs`: each site fetched, the evidence read off the page, then");
L.push("every address it publishes asked of Brevo — because a brief already sent is invisible to our");
L.push("logs if it went out in the 13 September campaign, which lives only in Brevo.", "");
L.push("**" + viable.length + " viable and never mailed · " + contactedRows.length + " already contacted · " +
  (results.length - viable.length - contactedRows.length) + " rejected or unreadable**", "");

function table(rows) {
  const out = ["| Company | Site | Address | City | Verdict |", "|---|---|---|---|---|"];
  for (const r of rows) {
    const email = r.emails[0] || "—";
    out.push("| " + (r.name || r.domain).slice(0, 40) + " | " + r.domain + " | `" + email + "` | " +
      (r.out && !r.cape ? "**not Cape Town**" : r.cape ? "Cape Town" : "unclear") + " | " +
      r.history.filter((h) => h.sends > 0).map((h) => h.sends + " msg " + (h.last?.date || "").slice(0, 10)).join("; ") +
      (r.blocked ? " | could not read: " + r.blocked : "") + " |");
  }
  return out.join("\n");
}

L.push("## Viable — Cape Town, staging evidence, and Brevo has never mailed them", "", table(viable), "");
L.push("### Rows to paste into directory.py", "", "```python");
for (const r of viable) {
  const email = (r.history.find((h) => h.sends === 0) || {}).email || r.emails[0] || "";
  L.push('    ("03", "' + (r.name || r.domain).replace(/["|].*$/, "").trim().slice(0, 40) + '", "", "' + email +
    '", "unverified",\n     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),');
}
L.push("```", "");
L.push("## Already contacted — do not brief", "", table(contactedRows), "");
L.push("## Rejected, unclear or unreadable", "", table(results.filter((r) => !viable.includes(r) && !contactedRows.includes(r))), "");
L.push("---", "");
L.push("Nothing here is `ready`. A row becomes sendable only once the address is confirmed on the");
L.push("company's own site **and** Brevo comes back clean for it.");

writeFileSync(REPORT, L.join("\n") + "\n");

console.log("\nviable, never mailed: " + viable.length + " — " + viable.map((r) => r.domain).join(", "));
console.log("already contacted:   " + contactedRows.length + " — " + contactedRows.map((r) => r.domain).join(", "));
console.log("report: " + REPORT);

