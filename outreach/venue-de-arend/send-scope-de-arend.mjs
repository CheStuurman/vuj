#!/usr/bin/env node
/**
 * VÚJ — De Arend: venue hire request + the Runway Scope shared for information.
 *
 * This is a VENUE mail, not a supplier RFQ. The only thing De Arend is asked to
 * QUOTE is the venue hire; the rest of the scope is shared so they have the full
 * picture. The copy is derived from the CCPP scope (outreach/wave5-correction.*)
 * so it cannot drift from the brief that went out this morning.
 *
 * SAFETY — same double gate as the CCPP mail:
 *   Dry run is the DEFAULT and sends nothing:
 *     node outreach/venue-de-arend/send-scope-de-arend.mjs
 *   Sending ALWAYS requires --confirm-send:
 *     ... --test --confirm-send   (one copy, to you only)
 *   A real venue send requires --confirm-send AND --confirm-supplier-send:
 *     ... --send --confirm-send --confirm-supplier-send
 *
 * Carries the VÚJ logo plus the two stage reference renders, inline by CID. The
 * dry run inlines them as data URIs so the preview is self-contained.
 */
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");

const SENDER = { name: "VÚJ", email: "info@vujlabel.com" };
const BCC = "chestuurmanmoses@gmail.com";
const SUBJECT = "VÚJ × {{COMPANY}} — Venue Hire & Runway Scope";
const LOGO = join(REPO, "public", "logo-email.png");
const LOGO_CID = "vuj-logo.png";
/* the same two renders the CCPP scope carries — outreach/renders/ */
const RENDERS = ["runway-render-1.jpg", "runway-render-2.jpg"].map((file) => ({
  name: file,
  cid: file,
  mime: "image/jpeg",
  path: join(HERE, "..", "renders", file),
}));
const DELAY_MS = 3000;
const TAGS = ["venue-enquiry", "de-arenda", "scope"];
const LOG_PATH = join(HERE, "sent-scope-de-arend.jsonl");
const PREVIEW_DIR = join(HERE, "..", "preview");

const COMPANIES = [{ name: "De Arend", emails: ["info@dearend.co.za"] }];

/* ── Mode parsing ─────────────────────────────────────────────────────── */
const args = process.argv.slice(2);
const MODE = args.includes("--send") ? "send" : args.includes("--test") ? "test" : "dry";
const CONFIRMED = args.includes("--confirm-send");
const SUPPLIER_CONFIRMED = args.includes("--confirm-supplier-send");
const onlyArg = args.find((a) => a.startsWith("--only="));
const ONLY = onlyArg ? onlyArg.split("=")[1].toLowerCase() : null;

if (MODE !== "dry" && !CONFIRMED) {
  console.error("REFUSED: sending requires --confirm-send.\n         A dry run needs no flags.");
  process.exit(1);
}
if (MODE === "send" && !SUPPLIER_CONFIRMED) {
  console.error(
    "REFUSED: this mails a real venue and needs a second, explicit flag.\n" +
      "         node outreach/venue-de-arend/send-scope-de-arend.mjs --send --confirm-send --confirm-supplier-send\n" +
      "         (or --test --confirm-send to send one copy to yourself only)"
  );
  process.exit(1);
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
      .replaceAll("{{TRADING}}", "VÚJ")
      .replaceAll("{{CLIENT}}", "FORMS CLOTHING (PTY) LTD")
      .replaceAll("{{LOCATION}}", "Cape Town / Western Cape Winelands")
      .replaceAll("{{VENUE}}", "De Arend Main Hall — 393.80 m²")
      .replaceAll("{{DURATION}}", "3 days — setup, rehearsal, show day")
      .replaceAll("{{STYLE_URL}}", "https://www.youtube.com/watch?v=ZrtT_ROXyes")
      .replace(/{{logoCid}}/g, "cid:" + LOGO_CID)
      .replaceAll("{{render1Cid}}", "cid:" + RENDERS[0].cid)
      .replaceAll("{{render2Cid}}", "cid:" + RENDERS[1].cid);
  const html = fill(readFileSync(join(HERE, "venue-hire-scope.html"), "utf8"));
  const text = fill(readFileSync(join(HERE, "venue-hire-scope.txt"), "utf8"));
  return { subject: SUBJECT.replaceAll("{{COMPANY}}", name), html, text };
}

function sentEmails() {
  if (!existsSync(LOG_PATH)) return new Set();
  return new Set(
    readFileSync(LOG_PATH, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line).email;
        } catch {
          return null;
        }
      })
      .filter(Boolean)
  );
}

async function send(name, email, extra) {
  const b = build(name);
  const body = {
    sender: SENDER,
    replyTo: SENDER,
    to: [{ email }],
    subject: b.subject,
    htmlContent: b.html,
    textContent: b.text,
    attachment: [
      { name: LOGO_CID, content: readFileSync(LOGO).toString("base64"), cid: LOGO_CID },
      ...RENDERS.map((r) => ({
        name: r.name,
        content: readFileSync(r.path).toString("base64"),
        cid: r.cid,
      })),
    ],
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
  const renderData = RENDERS.map((r) => ({
    cid: r.cid,
    data: "data:" + r.mime + ";base64," + readFileSync(r.path).toString("base64"),
  }));
  console.log("DRY RUN — no emails will be sent.\n");
  for (const c of targets()) {
    const b = build(c.name);
    const leftovers = [...new Set((b.html + b.text).match(/{{[A-Za-z0-9_]+}}/g) || [])];
    const sections = (b.html.match(/<h2>/g) || []).length;
    const rows = (b.html.match(/class="lbl"/g) || []).length;
    const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const file = join(PREVIEW_DIR, "venue-hire-scope-" + slug + ".html");
    let preview = b.html.replace(new RegExp("cid:" + LOGO_CID, "g"), logoData);
    for (const r of renderData) preview = preview.split("cid:" + r.cid).join(r.data);
    writeFileSync(file, preview);
    console.log("  " + c.name.padEnd(22) + c.emails.join(", "));
    console.log("  " + " ".repeat(22) + "subject: " + b.subject);
    console.log("  " + " ".repeat(22) + "sections: " + sections + "  (8 scope + Please note + Quote requested)");
    console.log("  " + " ".repeat(22) + "labelled rows: " + rows + "  (5 facts + 28 scope + 1 venue hire)");
    console.log("  " + " ".repeat(22) + "unresolved placeholders: " + (leftovers.length ? leftovers.join(", ") : "none"));
    console.log("  " + " ".repeat(22) + "preview: " + file + "\n");
  }
  console.log("To send one copy to yourself:  node outreach/venue-de-arend/send-scope-de-arend.mjs --test --confirm-send");
  console.log("To send to the venue:          node outreach/venue-de-arend/send-scope-de-arend.mjs --send --confirm-send --confirm-supplier-send");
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

