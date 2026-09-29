#!/usr/bin/env node
/**
 * SUPERSEDED, 25 Sep 2026 — this sender refuses to leave the machine. See the
 * SUPERSEDED guard under mode parsing, and section 09 of the RFQ pack.
 *
 * The seventeen-home-pickup job now travels as **section 09 of the RFQ pack**:
 * `plan/_briefs.py` holds the scope, `outreach/rfq/build-briefs.py` builds it and
 * `outreach/rfq/send-rfq.mjs` sends it, with the double gate, the every-log
 * address guard and the Brevo reconcile this folder has no access to. Both
 * senders would write to the SAME four companies — which is how these four could
 * have been mailed twice with two different transport scopes.
 *
 * Two faults are fixed below as well, so that re-arming this file (delete the
 * SUPERSEDED constant and its guard) cannot repeat them: the venue fill no longer
 * writes "De Arend Estate" — the one string no brief may carry — and the
 * sent-address guard now reads every log in outreach/, as the pack's does.
 *
 * The shortlist this wave produced still stands, and it is why section 09 reads
 * the way it does: transport-brief/candidates.md.
 *
 * VÚJ — Model Transport Brief: the 17-model transport operation on its own.
 *
 * This brief is deliberately SEPARATE from the runway scope: a transport
 * operator cannot quote staging or media, and the runway scope should not be
 * padded with a transport spec its recipients were never going to price. The
 * copy in this folder (transport-brief.html / .txt) stands alone and is not
 * derived from outreach/wave5-correction.* — only the head, CSS and sign-off
 * are shared so it looks like every other brief we send.
 *
 * RECIPIENTS: four Cape Town services (see candidates.md). The brief itself is deliberately
 * minimal — pickups, dates and location only: no manager line, no driver or vehicle counts,
 * no routing advice, no duties list. How many vehicles to run and how to route them is the
 * operator's business, so each of these can quote the whole job or the part of it they can
 * do without reading scope they will never price. The placeholder guard below stops any
 * future stubbed entry from being mailed.
 *
 * SAFETY — double gate, same as every other brief:
 *   Dry run is the DEFAULT and sends nothing:
 *     node outreach/transport-brief/send-transport-brief.mjs
 *   Sending ALWAYS requires --confirm-send:
 *     ... --test --confirm-send   (one copy, to you only)
 *   A real supplier send requires --confirm-send AND --confirm-supplier-send:
 *     ... --send --confirm-send --confirm-supplier-send
 *   One company only:  --only=<part of the name>
 *
 * Carries the VÚJ logo inline by CID, and nothing else: there are no reference
 * renders in a transport brief.
 */
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");

const SENDER = { name: "VÚJ", email: "info@vujlabel.com" };
const BCC = "chestuurmanmoses@gmail.com";
const SUBJECT = "VÚJ × {{COMPANY}} — Model Transport Brief";
const LOGO = join(REPO, "public", "logo-email.png");
const LOGO_CID = "vuj-logo.png";
const DELAY_MS = 3000;
const TAGS = ["rfq", "model-transport", "transport-brief"];
const LOG_PATH = join(HERE, "sent-transport-brief.jsonl");
const PREVIEW_DIR = join(HERE, "..", "preview");
const SEARCH_FROM = join(REPO, "outreach");         // every log in the project, not just ours

/* Four verified Cape Town services — every address came from the company's own site
   and every mail domain carries MX records (checked 18 Sep), so none can bounce on
   the domain. Full profiles and the fit argument for each: candidates.md, same folder.
   A fifth lead (CT Shuttles / capetownshuttles.com) is deliberately NOT here: its own
   domain has no MX and the address's domain serves no website, so it is a phone call. */
const COMPANIES = [
  { name: "Howie's Transport", emails: ["howie@howiestransport.co.za"] },
  { name: "Airport Shuttle", emails: ["info@asct.co.za"] },
  { name: "Shuttle Cape Town", emails: ["info@shuttlecapetown.co.za"] },
  { name: "Cape Town Chauffeur", emails: ["info@capetownchauffeur.co.za"] },
];

/* ── Mode parsing ─────────────────────────────────────────────────────── */
const args = process.argv.slice(2);
const MODE = args.includes("--send") ? "send" : args.includes("--test") ? "test" : "dry";
const CONFIRMED = args.includes("--confirm-send");
const SUPPLIER_CONFIRMED = args.includes("--confirm-supplier-send");
const onlyArg = args.find((a) => a.startsWith("--only="));
const ONLY = onlyArg ? onlyArg.split("=")[1].toLowerCase() : null;

/* Superseded: the same job for the same four companies now travels as section 09
   of the pack. This sits ABOVE the double gate so that any attempt to send — with
   or without the flags — is told why, instead of being taught a set of flags that
   ends in a duplicate mail. A dry run still renders previews. */
const SUPERSEDED = "section 09 of the RFQ pack (outreach/rfq/send-rfq.mjs --section=09)";
if (MODE !== "dry" && SUPERSEDED) {
  console.error(
    "REFUSED: this transport wave is superseded by " + SUPERSEDED + ".\n" +
      "         Section 09 carries the same seventeen home pickups and home returns to the same\n" +
      "         four companies, with the every-log address guard and the Brevo reconcile this\n" +
      "         sender does not have. Send it there:\n" +
      "           node outreach/rfq/send-rfq.mjs --section=09\n" +
      "         To re-arm this sender instead, delete the SUPERSEDED constant and this guard."
  );
  process.exit(1);
}

if (MODE !== "dry" && !CONFIRMED) {
  console.error("REFUSED: sending requires --confirm-send.\n         A dry run needs no flags.");
  process.exit(1);
}
if (MODE === "send" && !SUPPLIER_CONFIRMED) {
  console.error(
    "REFUSED: this mails a real supplier and needs a second, explicit flag.\n" +
      "         node outreach/transport-brief/send-transport-brief.mjs --send --confirm-send --confirm-supplier-send\n" +
      "         (or --test --confirm-send to send one copy to yourself only)"
  );
  process.exit(1);
}
/* Guard: never mail a placeholder address, in any mode that leaves the machine.
   This runs BEFORE the helpers and the send loop — it used to sit at the foot of
   the file, where the send loop reached Brevo first and a placeholder address
   produced a 400 instead of a clean refusal. */
const PLACEHOLDER = /^(address-pending|tbd|tba|xxx?)$/i;
if (MODE !== "dry") {
  const stub = COMPANIES.filter((c) => c.emails.some((e) => PLACEHOLDER.test(e.split("@")[0])));
  if (stub.length) {
    console.error(
      "REFUSED: COMPANIES still holds " +
        stub.length +
        " placeholder recipient(s): " +
        stub.map((c) => c.name).join(", ") +
        "\n         Add the real transport company names and addresses first."
    );
    process.exit(1);
  }
}

/* ── Helpers ──────────────────────────────────────────────────────────── */
function brevoKey() {
  const env = readFileSync(join(REPO, ".env.local"), "utf8");
  return ((env.match(/^BREVO_API_KEY=(.*)$/m) || [])[1] || "").trim();
}

function targets() {
  const list = ONLY ? COMPANIES.filter((c) => c.name.toLowerCase().includes(ONLY)) : COMPANIES;
  if (!list.length) {
    console.error("No company matched --only=" + ONLY);
    process.exit(1);
  }
  return list;
}

function build(name) {
  const fill = (s) =>
    s
      .replaceAll("{{GREETING}}", "Hello " + name + " team,")
      .replaceAll("{{COMPANY}}", name)
      .replaceAll("{{TRADING}}", "VÚJ")
      .replaceAll("{{CLIENT}}", "FORMS CLOTHING (PTY) LTD")
      .replaceAll("{{LOCATION}}", "Cape Town / Western Cape Winelands")
      /* The venue now reads as every other brief reads it: "Cape Town / Western Cape
         Winelands — venue to be confirmed". This fill used to write "De Arend Estate" —
         the one string no brief may carry, refused by build-briefs.py's BANNED list. It
         was never mailed: this folder holds no log, so no supplier ever saw it. */
      .replaceAll("{{VENUE}}", "Cape Town / Western Cape Winelands — venue to be confirmed")
      /* There is deliberately NO {{DURATION}} fill here any more. The transport brief
         carries pickups, dates and location only — the old "Show duration / 3 days —
         setup, rehearsal, show day" row was cut on 18 Sep. Leaving the fill in meant a
         future template edit could quietly put the duration back in front of a supplier;
         removing it lets the placeholder guard below catch that instead. */
      .replace(/{{logoCid}}/g, "cid:" + LOGO_CID);
  const html = fill(readFileSync(join(HERE, "transport-brief.html"), "utf8"));
  const text = fill(readFileSync(join(HERE, "transport-brief.txt"), "utf8"));
  return { subject: SUBJECT.replaceAll("{{COMPANY}}", name), html, text };
}

function allLogs(dir) {
  /* The same walk as outreach/rfq/send-rfq.mjs: every log in the tree. */
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...allLogs(p));
    else if (entry.name.endsWith(".jsonl")) out.push(p);
  }
  return out;
}

function sentEmails() {
  /* Every accepted address in EVERY log in outreach/, not just this folder's. This
     read only sent-transport-brief.jsonl, so the moment section 09 of the pack had
     mailed Howie's, ASCT, Shuttle Cape Town and Cape Town Chauffeur, a run of this
     sender would have mailed all four again. build-briefs.py and the pack's sender
     both read the whole tree; this now matches them, 2xx only. */
  const seen = new Set();
  for (const file of allLogs(SEARCH_FROM)) {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      if (!line.trim()) continue;
      let rec;
      try {
        rec = JSON.parse(line);
      } catch {
        continue;
      }
      const status = rec.status;
      const email = (rec.email || "").toLowerCase();
      if (email && typeof status === "number" && status >= 200 && status < 300) seen.add(email);
    }
  }
  return seen;
}

async function send(name, email, extra) {
  const b = build(name);
  /* Never mail a template artefact. If the brief gains a {{PLACEHOLDER}} the fill map does
     not know, this stops before any network call rather than sending it to a supplier —
     the same class of bug as the placeholder guard above, one layer further in. */
  const leftovers = [...new Set((b.html + b.text).match(/{{[A-Za-z0-9_]+}}/g) || [])];
  if (leftovers.length) {
    console.error(
      "REFUSED: " + name + " — unresolved placeholder(s) in the brief: " + leftovers.join(", ") +
        "\n         Add the fill to build() or take the placeholder out of transport-brief.html / .txt."
    );
    process.exit(1);
  }
  const body = {
    sender: SENDER,
    replyTo: SENDER,
    to: [{ email }],
    subject: b.subject,
    htmlContent: b.html,
    textContent: b.text,
    attachment: [{ name: LOGO_CID, content: readFileSync(LOGO).toString("base64"), cid: LOGO_CID }],
    tags: TAGS.concat(extra || []),
  };
  if (email !== BCC) body.bcc = [{ email: BCC }];

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { accept: "application/json", "api-key": brevoKey(), "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const detail = (await res.text()).slice(0, 120);
  appendFileSync(
    LOG_PATH,
    JSON.stringify({ ts: new Date().toISOString(), company: name, email, status: res.status, detail }) + "\n"
  );
  console.log(res.status + " | " + name + " | " + email + " | " + detail.slice(0, 70));
}

/* ── Dry run: render the preview, send nothing ────────────────────────── */
if (MODE === "dry") {
  mkdirSync(PREVIEW_DIR, { recursive: true });
  const logoData = "data:image/png;base64," + readFileSync(LOGO).toString("base64");
  console.log("DRY RUN — no emails will be sent.\n");
  for (const c of targets()) {
    const b = build(c.name);
    const leftovers = [...new Set((b.html + b.text).match(/{{[A-Za-z0-9_]+}}/g) || [])];
    const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const file = join(PREVIEW_DIR, "transport-brief-" + slug + ".html");
    writeFileSync(file, b.html.replace(new RegExp("cid:" + LOGO_CID, "g"), logoData));
    console.log("  " + c.name.padEnd(40) + c.emails.join(", "));
    console.log("  " + " ".repeat(40) + "subject: " + b.subject);
    console.log("  " + " ".repeat(40) + "sections: " + (b.html.match(/<h2>/g) || []).length + "  (requirement, responsibilities, routes, please quote, please note)");
    console.log("  " + " ".repeat(40) + "labelled rows: " + (b.html.match(/class=\"lbl\"/g) || []).length + "  (6 facts + 7 requirement + 10 duties + 4 routes)");
    console.log("  " + " ".repeat(40) + "inline images: " + (b.html.match(/cid:/g) || []).length + "  (logo only)");
    console.log("  " + " ".repeat(40) + "unresolved placeholders: " + (leftovers.length ? leftovers.join(", ") : "none"));
    console.log("  " + " ".repeat(40) + "preview: " + file + "\n");
  }
  console.log("Send on your own instruction only:");
  console.log("  to yourself:  node outreach/transport-brief/send-transport-brief.mjs --test --confirm-send");
  console.log("  to suppliers: node outreach/transport-brief/send-transport-brief.mjs --send --confirm-send --confirm-supplier-send");
  console.log("  one company:  add --only=<part of the name>");
  process.exit(0);
}

/* ── Test: one email, to your own address only ────────────────────────── */
if (MODE === "test") {
  const who = targets()[0];
  console.log('TEST — one copy to ' + BCC + ' only, rendered as "' + who.name + '".\n');
  await send(who.name, BCC, ["test"]);
  process.exit(0);
}

/* ── Send: requires BOTH confirm flags ───────────────────────────────── */
const already = sentEmails();
for (const c of targets()) {
  for (const email of c.emails) {
    if (already.has(email)) {
      console.log("SKIP (already logged) | " + c.name + " | " + email);
      continue;
    }
    await send(c.name, email, []);
    await new Promise((r) => setTimeout(r, DELAY_MS));
  }
}
