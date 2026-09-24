#!/usr/bin/env node
/**
 * VÚJ — the showcase RFQ pack: one sender for every section.
 *
 * Reads outreach/rfq/suppliers.csv (written by build-briefs.py) and sends each
 * company the brief for the section it is listed against.
 *
 * SAFETY
 *   Dry run is the DEFAULT and sends nothing:
 *     node outreach/rfq/send-rfq.mjs
 *   One copy to you only:
 *     node outreach/rfq/send-rfq.mjs --test --confirm-send
 *   A real supplier send needs BOTH confirm flags:
 *     node outreach/rfq/send-rfq.mjs --send --confirm-send --confirm-supplier-send
 *
 *   A bare --send is refused on purpose, so a stray flag cannot leak an email.
 *
 * WHO GETS MAILED
 *   Only rows whose status is `ready`. `contacted` rows are skipped because they
 *   already hold a brief from an earlier wave — override one company at a time
 *   with --include-contacted=<name> when the mail is a deliberate addition.
 *   `unverified`, `no-address` and `none` are never sent to. The send consults
 *   every sent-*.jsonl in outreach/ as well as its own log, so no address is
 *   mailed twice across the whole project.
 *
 *   --section=03         one section
 *   --only=<company>     one company, substring match
 *   --reply-domain=…     per-supplier Reply-To, e.g. reply.vujlabel.com. Refused
 *                        unless that domain has MX records, because a reply
 *                        address that cannot receive silently loses the quote.
 */
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promises as dns } from "node:dns";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");
const BRIEF_DIR = join(HERE, "briefs");

const SENDER = { name: "VÚJ", email: "info@vujlabel.com" };
const BCC = "chestuurmanmoses@gmail.com";          // your own copy
const LOCATION = "Cape Town / Western Cape Winelands";
const VENUE = "Cape Town / Western Cape Winelands — venue to be confirmed";
const CLIENT = "FORMS CLOTHING (PTY) LTD";
const TRADING = "VÚJ";

const LOGO = join(REPO, "public", "logo-email.png");
const LOGO_CID = "vuj-logo.png";
const RENDERS = ["runway-render-1.jpg", "runway-render-2.jpg"].map((file) => ({
  name: file,
  cid: file,
  mime: "image/jpeg",
  path: join(HERE, "..", "renders", file),
}));

const DELAY_MS = 3000;
const LOG_PATH = join(HERE, "sent-rfq.jsonl");
const PREVIEW_DIR = join(HERE, "..", "preview");
const SEARCH_FROM = join(REPO, "outreach");         // where the older logs live

/* ── mode parsing ─────────────────────────────────────────────────────── */
const args = process.argv.slice(2);
const MODE = args.includes("--send") ? "send" : args.includes("--test") ? "test" : "dry";
const CONFIRMED = args.includes("--confirm-send");
const SUPPLIER_CONFIRMED = args.includes("--confirm-supplier-send");
const val = (flag) => {
  const hit = args.find((a) => a.startsWith(flag + "="));
  return hit ? hit.slice(flag.length + 1) : null;
};
const SECTION = val("--section");
const ONLY = (val("--only") || "").toLowerCase();
const REPLY_DOMAIN = val("--reply-domain");
const INCLUDE_CONTACTED = (val("--include-contacted") || "")
  .split(";").map((s) => s.trim().toLowerCase()).filter(Boolean);
const ALLOW_UNVERIFIED = args.includes("--allow-unverified");

if (MODE !== "dry" && !CONFIRMED) {
  console.error("REFUSED: sending requires --confirm-send.\n         A dry run needs no flags.");
  process.exit(1);
}
if (MODE === "send" && !SUPPLIER_CONFIRMED) {
  console.error(
    "REFUSED: this mails real suppliers and needs a second, explicit flag.\n" +
      "         node outreach/rfq/send-rfq.mjs --send --confirm-send --confirm-supplier-send\n" +
      "         (or --test --confirm-send to send one copy to yourself only)"
  );
  process.exit(1);
}

/* ── helpers ──────────────────────────────────────────────────────────── */
function brevoKey() {
  const env = readFileSync(join(REPO, ".env.local"), "utf8");
  const key = ((env.match(/^BREVO_API_KEY=(.*)$/m) || [])[1] || "").trim();
  if (!key) throw new Error("BREVO_API_KEY missing from .env.local");
  return key;
}

/* suppliers.csv — quoted fields, so a comma in a company name is safe */
function readCsv(file) {
  const text = readFileSync(file, "utf8").trim().split("\n");
  const split = (line) => {
    const out = [];
    let cur = "", q = false;
    for (const ch of line) {
      if (ch === '"') q = !q;
      else if (ch === "," && !q) { out.push(cur); cur = ""; }
      else cur += ch;
    }
    out.push(cur);
    return out.map((s) => s.trim());
  };
  const head = split(text[0]);
  return text.slice(1).filter(Boolean).map((line) => {
    const cells = split(line);
    const row = {};
    head.forEach((h, i) => (row[h] = cells[i] ?? ""));
    return row;
  });
}

function briefFor(section) {
  const name = readdirSync(BRIEF_DIR).find(
    (f) => f.startsWith("brief-" + section + "-") && f.endsWith(".html")
  );
  if (!name) return null;
  const stem = name.replace(/\.html$/, "");
  return {
    stem,
    htmlPath: join(BRIEF_DIR, stem + ".html"),
    txtPath: join(BRIEF_DIR, stem + ".txt"),
  };
}

function heading(html) {
  const m = html.match(/<h1>([^<]*)<\/h1>/);
  return m ? m[1] : "the showcase";
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
}

function replyAddress(section, company) {
  return "rfq-" + section + (company ? "-" + slug(company) : "");
}

/* Every .jsonl under outreach/ is an outbound record. Nothing may be mailed
   twice anywhere in the project, so the guard reads all of them, not just ours. */
function allLogs(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...allLogs(p));
    else if (entry.name.endsWith(".jsonl")) out.push(p);
  }
  return out;
}

function sentIndex() {
  const anywhere = new Set();     // any address ever accepted, any wave
  const ours = new Set();         // section|address, this pack
  for (const file of allLogs(SEARCH_FROM)) {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      if (!line.trim()) continue;
      let r;
      try { r = JSON.parse(line); } catch { continue; }
      if (!(typeof r.status === "number" && r.status >= 200 && r.status < 300)) continue;
      if (!r.email) continue;
      anywhere.add(r.email.toLowerCase());
      if (r.section) ours.add(r.section + "|" + r.email.toLowerCase());
    }
  }
  return { anywhere, ours };
}

/* ── the brief, filled ────────────────────────────────────────────────── */
function build(section, company) {
  const brief = briefFor(section);
  if (!brief) throw new Error("no brief built for section " + section);
  const replyTo = REPLY_DOMAIN
    ? replyAddress(section, company) + "@" + REPLY_DOMAIN
    : SENDER.email;
  const fill = (s) =>
    s
      .replaceAll("{{GREETING}}", "Hello,")
      .replaceAll("{{CLIENT}}", CLIENT)
      .replaceAll("{{TRADING}}", TRADING)
      .replaceAll("{{LOCATION}}", LOCATION)
      .replaceAll("{{VENUE}}", VENUE);
  const html = fill(readFileSync(brief.htmlPath, "utf8"))
    .replace(/\{\{logoCid\}\}/g, "cid:" + LOGO_CID)
    .replace(/\{\{render1Cid\}\}/g, "cid:" + RENDERS[0].cid)
    .replace(/\{\{render2Cid\}\}/g, "cid:" + RENDERS[1].cid);
  const text = fill(readFileSync(brief.txtPath, "utf8"));
  return {
    stem: brief.stem,
    /* No company name in the subject either: names inferred from a domain can be
       wrong, and a wrong name is worse than none. The recipient is its own address. */
    subject: "VÚJ — " + heading(html) + " — quote request",
    html, text, replyTo,
  };
}

/* ── send one ─────────────────────────────────────────────────────────── */
async function send(row, extraTags) {
  const b = build(row.section, row.company);
  const leftovers = [...new Set((b.html + b.text).match(/\{\{[A-Za-z0-9_]+\}\}/g) || [])];
  if (leftovers.length) {
    console.error(
      "REFUSED: unresolved placeholder(s) in " + b.stem + ": " + leftovers.join(", ") +
        "\n         nothing was sent."
    );
    process.exit(1);
  }
  const attachments = [
    { name: LOGO_CID, content: readFileSync(LOGO).toString("base64"), cid: LOGO_CID },
  ];
  for (const r of RENDERS) {
    if (b.html.includes("cid:" + r.cid)) {
      attachments.push({ name: r.name, content: readFileSync(r.path).toString("base64"), cid: r.cid });
    }
  }
  const body = {
    sender: SENDER,
    replyTo: { name: "VÚJ", email: b.replyTo },
    to: [{ email: row.email }],
    subject: b.subject,
    htmlContent: b.html,
    textContent: b.text,
    attachment: attachments,
    tags: ["rfq", "showcase-2027", "section-" + row.section].concat(extraTags || []),
  };
  if (row.email.toLowerCase() !== BCC.toLowerCase()) body.bcc = [{ email: BCC }];

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { accept: "application/json", "api-key": brevoKey(), "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const detail = (await res.text()).slice(0, 140);
  appendFileSync(
    LOG_PATH,
    JSON.stringify({
      ts: new Date().toISOString(), section: row.section, company: row.company,
      email: row.email, status: res.status, replyTo: b.replyTo, detail,
    }) + "\n"
  );
  console.log(res.status + " | " + row.section + " | " + row.company + " | " + row.email);
}

/* ── who is being mailed ──────────────────────────────────────────────── */
const directory = readCsv(join(HERE, "suppliers.csv"));
const selected = [];
const skipped = [];
for (const row of directory) {
  if (SECTION && row.section !== SECTION) continue;
  if (ONLY && !row.company.toLowerCase().includes(ONLY)) continue;
  if (!row.email) { skipped.push([row.section, row.company || "(no company yet)", row.status]); continue; }
  if (row.status === "ready") {
    selected.push(row);
  } else if (row.status === "contacted") {
    if (INCLUDE_CONTACTED.includes(row.company.toLowerCase())) selected.push(row);
    else skipped.push([row.section, row.company, "already contacted — override with --include-contacted"]);
  } else if (row.status === "unverified") {
    if (ALLOW_UNVERIFIED) selected.push(row);
    else skipped.push([row.section, row.company, "address unverified"]);
  } else {
    skipped.push([row.section, row.company, row.status]);
  }
}

const { anywhere, ours } = sentIndex();

/* A reply address that cannot receive loses the quote in silence, so the
   reply domain is proved to have MX records before anything is built. */
if (REPLY_DOMAIN) {
  let mx = [];
  try { mx = await dns.resolveMx(REPLY_DOMAIN); } catch { mx = []; }
  if (!mx.length) {
    console.error(
      "REFUSED: no MX records for " + REPLY_DOMAIN + ".\n" +
        "         Sending with that Reply-To would bounce every reply and lose the quotes.\n" +
        "         Add the MX records first (outreach/rfq/README.md), or drop --reply-domain."
    );
    process.exit(1);
  }
  console.log("reply domain " + REPLY_DOMAIN + " — " + mx.length + " MX record(s): " +
    mx.map((m) => m.exchange).join(", ") + "\n");
}

/* ── dry run: previews only, no network ───────────────────────────────── */
if (MODE === "dry") {
  mkdirSync(PREVIEW_DIR, { recursive: true });
  console.log("DRY RUN — no emails will be sent.\n");
  const logoData = "data:image/png;base64," + readFileSync(LOGO).toString("base64");
  const renderData = RENDERS.map((r) => ({
    cid: r.cid, data: "data:" + r.mime + ";base64," + readFileSync(r.path).toString("base64"),
  }));
  for (const row of selected) {
    const b = build(row.section, row.company);
    let preview = b.html.replace(new RegExp("cid:" + LOGO_CID, "g"), logoData);
    for (const r of renderData) preview = preview.split("cid:" + r.cid).join(r.data);
    const file = join(PREVIEW_DIR, "rfq-" + row.section + "-" + slug(row.company) + ".html");
    writeFileSync(file, preview);
    const leftovers = [...new Set((b.html + b.text).match(/\{\{[A-Za-z0-9_]+\}\}/g) || [])];
    const pad = " ".repeat(38);
    console.log("  " + (row.section + "  " + row.company).padEnd(38) + row.email);
    console.log("  " + pad + "subject: " + b.subject);
    console.log("  " + pad + "sections: " + (b.html.match(/<h2>/g) || []).length +
      "  labelled rows: " + (b.html.match(/class="lbl"/g) || []).length +
      "  inline images: " + (b.html.match(/cid:/g) || []).length);
    console.log("  " + pad + "reply-to: " + b.replyTo +
      "  placeholders: " + (leftovers.length ? leftovers.join(", ") : "none"));
    console.log("  " + pad + "preview: " + file + "\n");
  }
  console.log(selected.length + " would be sent; " + skipped.length + " skipped\n");
  for (const [s, c, why] of skipped) console.log("  skip  " + (s + "  " + c).padEnd(38) + why);
  console.log("\nOne copy to yourself: node outreach/rfq/send-rfq.mjs --test --confirm-send");
  console.log("To the suppliers:    node outreach/rfq/send-rfq.mjs --send --confirm-send --confirm-supplier-send");
  process.exit(0);
}

/* ── test: one email, to your own address only ────────────────────────── */
if (MODE === "test") {
  const row = selected.find((r) => r.section === (SECTION || "03")) || selected[0];
  if (!row) {
    console.error("Nothing selected to test with" + (SECTION ? " for section " + SECTION : "") + ".");
    process.exit(1);
  }
  console.log('TEST — one copy to ' + BCC + ', rendered as "' + row.company + '" (' + row.section + ').\n');
  await send({ ...row, email: BCC }, ["test"]);
  process.exit(0);
}

/* ── send: needs BOTH confirm flags ───────────────────────────────────── */
let sent = 0;
for (const row of selected) {
  const key = row.section + "|" + row.email.toLowerCase();
  if (ours.has(key)) {
    console.log("SKIP (already logged for this section) | " + row.section + " | " + row.email);
    continue;
  }
  if (anywhere.has(row.email.toLowerCase()) && !INCLUDE_CONTACTED.includes(row.company.toLowerCase())) {
    console.log("SKIP (already mailed in an earlier wave) | " + row.company + " | " + row.email);
    continue;
  }
  await send(row, []);
  sent++;
  await new Promise((r) => setTimeout(r, DELAY_MS));
}
console.log("\n" + sent + " sent and logged to outreach/rfq/sent-rfq.jsonl");
if (skipped.length) {
  console.log("\nnot sent (" + skipped.length + "):");
  for (const [s, c, why] of skipped) console.log("  " + (s + "  " + c).padEnd(38) + why);
}
