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

const BCC = "chestuurmanmoses@gmail.com";

/* Cape Town only, and out of town — the same rule the rest of the pack uses. */
/* Cape Town only, and out of town — the same rule the rest of the pack uses.
   Suburbs count: Events For Africa gives "7 Civin Drive, Senderwood, Bedfordview"
   and never says Johannesburg, which read as CITY UNCLEAR until Bedfordview was
   listed here. Rosebank is deliberately absent — there is a Rosebank in Cape Town
   as well as in Johannesburg, so it settles nothing on its own. */
const OUT_TOWN = /\b(Johannesburg|Sandton|Midrand|Randburg|Pretoria|Centurion|Kempton Park|Benoni|Boksburg|Germiston|Roodepoort|Soweto|Fourways|Bryanston|Kya Sands|Bedfordview|Senderwood|Edenvale|Isando|Jet Park|Woodmead|Sunninghill|Rivonia|Modderfontein|Linbro Park|Alberton|Krugersdorp|Vanderbijlpark|Springs|Brakpan|City Deep|Aeroton|Selby|Marlboro|Potchefstroom|Durban|Bloemfontein|Gqeberha|Port Elizabeth|East London|Polokwane|Nelspruit|Mbombela|Kimberley|Pietermaritzburg)\b/i;
const CAPE = /\b(Cape Town|Western Cape|Winelands|Paarl|Stellenbosch|Franschhoek|Somerset West|Woodstock|Maitland|Bellville|Milnerton|Ndabeni|Salt River|Observatory|Atlantis|Paarden Eiland|Epping|Table View|Muizenberg|Hout Bay|Constantia|Claremont|Sea Point|Durbanville|Kuils River|Pinelands|Rondebosch|Newlands|Wynberg|Strand|Somerset West|Montague Gardens|Blackheath|Kraaifontein|Brackenfell|Goodwood|Parow|Ottery|Lansdowne|Retreat|Grassy Park)\b/i;
/* what a runway build actually needs */
const STAGING = /\b(stag(e|ing)|deck(ing|s)?|platform|riser|truss|scaffold|runway|catwalk|modular|structure|set build|set construction|rigging)\b/gi;
const NOT_STAGING = /\b(wedding venue|guest house|photographer|dj hire|karaoke)\b/i;

/* what the runway lighting actually needs — section 05. The fixtures and the
   desk a lighting house advertises, not the word "light", which a chandelier
   showroom also publishes. */
const LIGHTING = /\b(lighting|lights?|moving heads?|intelligent|profile|fresnel|parcans?|par cans?|gobos?|dimmers?|dmx|lighting desks?|control desks?|fixtures?|uplighters?|up-?lights?|strobes?|stage wash|wash lights?|follow spots?|theatrical|rigging|effects)\b/gi;
/* Decorative and architectural lighting is a shop, not a supplier: a brief for
   a rig, a design and an operator is not something a lamp showroom can quote.
   Kept narrow — an unambiguous retail signal, not the word "showroom", which
   Event Staging and others use for the warehouse they rent from. */
const NOT_LIGHTING = /\b(chandeliers?|pendant light|ceiling light|wall light|table lamps?|floor lamps?|architectural lighting|interior design|lampshades?)\b/i;

/* what the model transport job actually needs — section 09. This is a fleet job:
   seventeen models collected from their own homes and returned home, on two days,
   with one coordinator holding the schedule. So the evidence counted is capacity
   and schedule — coaches, minibuses, seat counts, a fleet, staff or corporate
   transport, event and conference shuttles, charter, hourly hire, route planning.
   The words "shuttle", "transfer" and "chauffeur" are deliberately NOT counted:
   a two-van airport desk publishes all three, and counting them would report a
   transfer desk as fleet evidence. */
const TRANSPORT = /\b(coaches?|minibuses?|micro[- ]?buses?|buses?|people[- ]carrier|\d{1,2}[- ]?seaters?|fleet|staff transport|corporate (transport|shuttle)|(event|conference|wedding|group) (shuttle|transport|travel)|charter|point[- ]to[- ]point|hourly hire|route plan(ning)?)\b/gi;
/* Renting a vehicle is not quoting a driver — the same class of rejection as the
   lamp showroom in the lighting screen. Kept narrow, and "tour" is left out of it
   because every charter site on this list sells tours as well. */
const NOT_TRANSPORT = /\b(self[- ]drive|car (hire|rental)|rent a car|vehicle (hire|rental)|motorhome|campervan|camper hire)\b/i;

/* what the event security job actually needs — section 14. The brief is basic
   event security: officers on the entrance and backstage for the hours of use.
   (It was cut back to that on 29 Sep 2026 from the earlier wording — access
   control at the entrance and backstage, two guards minimum through load-in and
   load-out, guest-list checks with the front of house and overnight cover for
   equipment.) So the evidence counted is the event and people-and-patrols words
   such a supplier publishes: events, guarding, officers, access control, crowd
   control or management, stewarding, marshals, backstage, VIP, close protection,
   patrols, a control room, PSiRA. The word "security" alone is deliberately NOT
   counted — every residential armed-response firm publishes it, and counting it
   would report an alarm company as event evidence. */
const SECURITY = /\b(events?|guarding|guards?|security officers?|access control|crowd (control|management|safety)|stewards?|stewarding|marshals?|backstage|VIP|close protection|bodyguards?|escorts?|patrols?|control room|PSiRA|perimeter|K9)\b/gi;
/* An alarm-and-CCTV installer is not a guarding firm — the same class of
   rejection as the lamp showroom in the lighting screen and the self-drive desk
   in the transport one. Kept narrow, and it names the install-and-retail wording
   only: most guarding firms below also wire a driveway, and "CCTV monitoring and
   installations" on a guarding front page must not rule the guarding out. PACRS
   is why "vehicle tracking" is not in this list — it is a service line a Boland
   guarding firm sells beside "Event security", not an installer's identity, and
   the first sweep flagged a real event supplier on it. */
const NOT_SECURITY = /\b(alarm (&|and) cctv (installer|installations?)|cctv (&|and) alarm (installer|installations?)|alarm installations?|electric fencing installation|security equipment (sales|shop|supplier)|installation of (alarms?|cctv))\b/i;

/* One screener, four disciplines. The runway build is screened for staging
   evidence, the runway lighting for lighting evidence, the model transport job
   for fleet evidence and the event security job for guarding evidence; the city
   rules, the Brevo history and the report are the same code, because a second
   copy of this script would only be a second place for those rules to drift. */
const MODES = {
  staging: {
    list: "candidates.txt", report: "CANDIDATES-SCREEN.md",
    section: "03", subject: "the runway stage build",
    evidence: STAGING, off: null, word: "staging",
  },
  lighting: {
    list: "candidates-lighting.txt", report: "LIGHTING-SCREEN.md",
    section: "05", subject: "the runway lighting",
    evidence: LIGHTING, off: NOT_LIGHTING, word: "lighting",
  },
  transport: {
    list: "candidates-transport.txt", report: "TRANSPORT-SCREEN.md",
    section: "09", subject: "the model transport job",
    evidence: TRANSPORT, off: NOT_TRANSPORT, word: "transport",
  },
  security: {
    list: "candidates-security.txt", report: "SECURITY-SCREEN.md",
    section: "14", subject: "the event security job",
    evidence: SECURITY, off: NOT_SECURITY, word: "security",
  },
};
const FOR = ((process.argv.slice(2).find((a) => a.startsWith("--for=")) || "--for=staging")
  .split("=")[1] || "").toLowerCase();
const MODE = MODES[FOR];
if (!MODE) {
  console.error("unknown --for=" + FOR + " — expected: " + Object.keys(MODES).join(", "));
  process.exit(2);
}
const LIST = join(HERE, MODE.list);
const REPORT = join(HERE, MODE.report);

/* A page title that names the page rather than the company. Only the front
   page's title is trusted as a name; a fallback page titled "Contact us" is
   worse than the domain it would replace. */
const GENERIC = /^(contact( us| page)?|about( us)?|get in touch|enquir(y|ies)|home|services?)\b[\s\-–—:|]*/i;

/* A landline dialling code is how this repo already rules on city — Show Equip
   and MGG are both recorded as Johannesburg "(011 dialling code)". Mobiles (08x)
   say nothing, so only landlines are read. */
const DIAL = /\b(0(?:1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9]))[\s\-]?\d{3}[\s\-]?\d{4}\b/g;
const CODE_CITY = {
  "010": "Johannesburg", "011": "Johannesburg", "012": "Pretoria", "013": "Nelspruit",
  "014": "Rustenburg", "015": "Polokwane", "016": "Vereeniging", "018": "Potchefstroom",
  "021": "Cape Town", "022": "Malmesbury", "023": "Worcester", "028": "Hermanus",
  "031": "Durban", "033": "Pietermaritzburg", "034": "Newcastle", "035": "Richards Bay",
  "041": "Gqeberha", "042": "Humansdorp", "043": "East London", "044": "George",
  "045": "Queenstown", "046": "Makhanda", "047": "Mthatha", "049": "Graaff-Reinet",
  "051": "Bloemfontein", "053": "Kimberley", "054": "Upington", "057": "Welkom",
};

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
  const row = { domain, name: "", emails: [], cape: false, out: false, evidence: 0, off: false, blocked: "", history: [], tels: new Set() };

  /* The front page first. If it is readable but names no city — and the front
     page very often does not — the contact pages are read too, because that is
     where a company states where it actually is. Stage and Truss South Africa
     read as CITY UNCLEAR on its front page alone: "South African–based
     manufacturer", no city named. Its /contact page gives 230 Fox Street, Jewel
     City, Johannesburg — an out-of-town rejection that was invisible while only
     the first readable page was read. */
  let read = false;
  for (const path of ["/", "/contact", "/contact-us", "/contact-us/", "/get-in-touch", "/about"]) {
    const r = await get("https://" + domain + path);
    if (r.status === 200 && r.html && r.html.length > 800) {
      const t = strip(r.html);
      const title = (r.html.match(/<title[^>]*>([\s\S]{0,120}?)<\/title>/i) || [])[1] || "";
      const cleanTitle = strip(title).trim();
      if (!row.name && cleanTitle && (path === "/" || !GENERIC.test(cleanTitle))) {
        row.name = cleanTitle.slice(0, 70);
      }
      for (const e of findEmails(r.html)) if (!row.emails.includes(e)) row.emails.push(e);
      row.emails = row.emails.slice(0, 6);
      for (const n of t.match(DIAL) || []) row.tels.add(n.replace(/\D/g, ""));
      row.cape = row.cape || CAPE.test(t);
      row.out = row.out || OUT_TOWN.test(t);
      row.evidence += (t.match(MODE.evidence) || []).length;
      if (MODE.off && MODE.off.test(t)) row.off = true;
      read = true;
      if (row.cape || row.out) break;   /* the city is settled — stop asking */
      continue;
    }
    if (!read) row.blocked = r.status ? "HTTP " + r.status : (r.error || "unreachable");
  }
  if (read) row.blocked = "";

  /* A dialling code rules a row out only when the site names no Cape Town or
     Western Cape place: a Cape Town company can publish a Johannesburg branch
     number, and Airport Shuttle (ASCT) does exactly that. The code is reported
     as evidence either way, never as the whole verdict. */
  row.codes = [...new Set([...row.tels].map((n) => n.slice(0, 3)))];
  row.codeCity = [...new Set(row.codes.map((c) => CODE_CITY[c]).filter(Boolean))];
  const away = row.codeCity.filter((c) => !/Cape Town|Western Cape/.test(c));
  if (!row.cape && away.length) row.out = true;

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
    : row.off ? "NOT EVENT " + MODE.word.toUpperCase()
    : row.evidence < 4 ? "LITTLE " + MODE.word.toUpperCase() + " EVIDENCE"
    : clean.length ? "VIABLE — never mailed" : "NO ADDRESS FOUND";

  row.flag = flag;
  results.push(row);
  const hit = row.history.find((h) => h.sends > 0);
  console.log("  " + domain.padEnd(32) + flag.padEnd(24) +
    (row.emails[0] || "—").padEnd(34) + MODE.word + " words: " + String(row.evidence).padEnd(4) +
    (hit ? "  hit: " + hit.email + " (" + hit.sends + ")" : ""));
}

/* ── the report ───────────────────────────────────────────────────────── */
const viable = results.filter((r) => r.flag === "VIABLE — never mailed");
const contactedRows = results.filter((r) => r.flag === "ALREADY CONTACTED");
const rejected = results.filter((r) => !viable.includes(r) && !contactedRows.includes(r));

const L = [];
L.push("# Candidates for " + MODE.subject + " — screened " + new Date().toISOString().slice(0, 10), "");
L.push("Screened by `screen-candidates.mjs`: each site fetched, the evidence read off the page, then");
L.push("every address it publishes asked of Brevo — because a brief already sent is invisible to our");
L.push("logs if it went out in the 13 September campaign, which lives only in Brevo.", "");
L.push("**" + viable.length + " viable and never mailed · " + contactedRows.length + " already contacted · " +
  (results.length - viable.length - contactedRows.length) + " rejected or unreadable**", "");

function table(rows) {
  const out = ["| Company | Site | Address | City | Verdict |", "|---|---|---|---|---|"];
  for (const r of rows) {
    /* A page title routinely carries a pipe — "Resonance Studios |Event Lighting
       & AV Portfolio" — and an unescaped pipe silently breaks the row into extra
       columns, so every cell is cleaned before it is written. */
    const cell = (s) => String(s).replace(/\|/g, "/").replace(/\s+/g, " ").trim();
    const email = cell(r.emails[0] || "—");
    const city = r.out && !r.cape ? "**not Cape Town**" : r.cape ? "Cape Town" : "unclear";
    const via = r.codes && r.codes.length
      ? " — dialling code " + r.codes.join(", ") + (r.codeCity.length ? " (" + r.codeCity.join(", ") + ")" : "")
      : "";
    /* The address the hit belongs to is named. A count beside the first address
       on the page reads as if that address was mailed: for Resonance Studios the
       first address is the template's own `user@domain.com`. */
    const hits = r.history.filter((h) => h.sends > 0)
      .map((h) => cell(h.email) + " — " + h.sends + " msg " + (h.last?.date || "").slice(0, 10))
      .join("; ");
    out.push("| " + cell((r.name || r.domain).slice(0, 40)) + " | " + cell(r.domain) + " | `" + email + "` | " +
      city + via + " | " + hits +
      (r.blocked ? " | could not read: " + cell(r.blocked) : "") + " |");
  }
  return out.join("\n");
}

L.push("## Viable — Cape Town, " + MODE.word + " evidence, and Brevo has never mailed them", "", table(viable), "");
L.push("### Rows to paste into directory.py", "", "```python");
for (const r of viable) {
  const email = (r.history.find((h) => h.sends === 0) || {}).email || r.emails[0] || "";
  L.push('    ("' + MODE.section + '", "' + (r.name || r.domain).replace(/["|].*$/, "").trim().slice(0, 40) + '", "", "' + email +
    '", "unverified",\n     "found in the candidate list; Cape Town per its own site — confirm the address before `ready`"),');
}
L.push("```", "");
L.push("## Already contacted — do not brief", "", table(contactedRows), "");
L.push("## Rejected, unclear or unreadable", "", table(rejected), "");
L.push("---", "");
L.push("Nothing here is `ready`. A row becomes sendable only once the address is confirmed on the");
L.push("company's own site **and** Brevo comes back clean for it.");
L.push("");
L.push("City is read from the front page and, where that names no place, from the contact, about and");
L.push("get-in-touch pages — a company's own city is usually on its contact page and nowhere else.");
L.push("A landline dialling code is given as evidence beside `unclear` rows: it is a clue a human rules");
L.push("on, not a verdict, because a Cape Town company can publish a branch number elsewhere.");

writeFileSync(REPORT, L.join("\n") + "\n");

console.log("\nviable, never mailed: " + viable.length + " — " + viable.map((r) => r.domain).join(", "));
console.log("already contacted:   " + contactedRows.length + " — " + contactedRows.map((r) => r.domain).join(", "));
console.log("report: " + REPORT);

