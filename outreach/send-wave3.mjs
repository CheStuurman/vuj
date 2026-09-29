#!/usr/bin/env node
/**
 * VÚJ — Wave 3 outreach: "Runway Build, Stills & Video" quote request.
 *
 * SAFETY
 *   Dry run is the DEFAULT and sends nothing:
 *     node outreach/send-wave3.mjs
 *   Sending ALWAYS requires the explicit --confirm-send flag:
 *     node outreach/send-wave3.mjs --test --confirm-send   (one mail, to you only)
 *     node outreach/send-wave3.mjs --send --confirm-send   (the live send, 1.5s apart — the flag
 *                                                           only makes it possible; your word is
 *                                                           the permission. See CONFIRMATIONS.md)
 *   Add --group=core|parked or --only=<name> to work a subset,
 *   e.g. --group=core   or   --only=euroconnection
 *
 * A bare --send is refused on purpose, so a stray flag can never leak an email.
 */
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..");

/* ── Config (edit here, not in the templates) ─────────────────────────── */
const SENDER = { name: "VÚJ", email: "info@vujlabel.com" };
const BCC = "chestuurmanmoses@gmail.com"; // your own copy — never expose the list

/* Naming — same convention as brief 1:
   VÚJ is the TRADING BRAND; FORMS CLOTHING (PTY) LTD is the CLIENT of record
   (legal entity). The intro names both as "VÚJ (FORMS CLOTHING (PTY) LTD)",
   and the two are labelled separately as Client / Trading brand. */
const TRADING_NAME = "VÚJ";
const CLIENT_NAME = "FORMS CLOTHING (PTY) LTD";
const LOCATION = "Cape Town / Western Cape Winelands";
const DURATION = "3 days — set up, rehearsal, content day";
const DIMENSIONS = "Not yet finalised — please quote a high estimate";
const SUBJECT = "VÚJ × {{COMPANY}} — Quote Request: Runway Build, Lighting, Staging, Stills & Video";
const LOGO_PATH = join(REPO, "public", "logo-email.png");
const LOGO_CID = "vuj-logo.png";
const DELAY_MS = 3000;
const TAGS = ["rfq", "wave-3", "runway-build-stills-video"];
const LOG_PATH = join(HERE, "sent-wave3.jsonl");
const PREVIEW_DIR = join(HERE, "preview");

/* ── Send list: core (priority) + parked (comparison quotes) ──────────── */
const COMPANIES = [
  { group: "core", name: "Euroconnection", emails: ["julie@euroconnection.co.za", "film@euroconnection.co.za"] },
  { group: "core", name: "France Production", emails: ["info@franceproduction.co.za"] },
  { group: "core", name: "Orange Films", emails: ["vivian@orangefilms.co.za"] },
  { group: "core", name: "TinToy Films", emails: ["production@tintoy.tv", "warren@tintoy.tv"] },
  { group: "core", name: "Butterfly Films", emails: ["hello@butterflyfilms.com"] },
  { group: "parked", name: "Moonlighting", emails: ["shayne@moonlighting.co.za", "beccy@moonlighting.co.za"] },
  { group: "parked", name: "Farm Film Productions", emails: ["skip@farmfilm.tv"] },
  { group: "parked", name: "Carbon Films", emails: ["kirsten@carbonfilms.tv"] },
  { group: "parked", name: "Monkey Films", emails: ["clare@monkeyfilms.co.za"] },
  { group: "parked", name: "MR Film", emails: ["info@mrfilmsa.com"] },
  { group: "parked", name: "Epitome Studios", emails: ["info@thisisepitome.com"] },
  { group: "parked", name: "Delicious Films", emails: ["nicci@deliciousfilms.tv", "delicious@deliciousfilms.tv"] },
];

/* ── Mode parsing ─────────────────────────────────────────────────────── */
const args = process.argv.slice(2);
const MODE = args.includes("--send") ? "send" : args.includes("--test") ? "test" : "dry";
const CONFIRMED = args.includes("--confirm-send");
const onlyArg = args.find((a) => a.startsWith("--only="));
const ONLY = onlyArg ? onlyArg.split("=")[1].toLowerCase() : null;
const groupArg = args.find((a) => a.startsWith("--group="));
const GROUP = groupArg ? groupArg.split("=")[1].toLowerCase() : null;

if (MODE !== "dry" && !CONFIRMED) {
  console.error(
    "REFUSED: sending requires --confirm-send.\n" +
      "         A dry run needs no flags: node outreach/send-wave3.mjs"
  );
  process.exit(1);
}

/* ── Helpers ──────────────────────────────────────────────────────────── */
function brevoKey() {
  const env = readFileSync(join(REPO, ".env.local"), "utf8");
  return ((env.match(/^BREVO_API_KEY=(.*)$/m) || [])[1] || "").trim();
}

function targets() {
  let list = COMPANIES;
  if (GROUP) list = list.filter((c) => c.group === GROUP);
  if (ONLY) list = list.filter((c) => c.name.toLowerCase().includes(ONLY));
  if (!list.length) {
    console.error(
      "No company matched" + (GROUP ? " --group=" + GROUP : "") + (ONLY ? " --only=" + ONLY : "")
    );
    process.exit(1);
  }
  return list;
}

function build(name) {
  const fill = (s) =>
    s
      .replaceAll("{{GREETING}}", "Hello " + name + " team,")
      .replaceAll("{{TRADING}}", TRADING_NAME)
      .replaceAll("{{CLIENT}}", CLIENT_NAME)
      .replaceAll("{{LOCATION}}", LOCATION)
      .replaceAll("{{DURATION}}", DURATION)
      .replaceAll("{{DIMENSIONS}}", DIMENSIONS);
  const html = fill(readFileSync(join(HERE, "wave3-production-rfq.html"), "utf8")).replace(
    /{{logoCid}}/g,
    "cid:" + LOGO_CID
  );
  const text = fill(readFileSync(join(HERE, "wave3-production-rfq.txt"), "utf8"));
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
      { name: LOGO_CID, content: readFileSync(LOGO_PATH).toString("base64"), cid: LOGO_CID },
    ],
    tags: TAGS.concat(extra || []),
  };
  if (email !== BCC) body.bcc = [{ email: BCC }];

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": brevoKey(),
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const detail = (await res.text()).slice(0, 120);
  appendFileSync(
    LOG_PATH,
    JSON.stringify({
      ts: new Date().toISOString(),
      company: name,
      email,
      status: res.status,
      detail,
    }) + "\n"
  );
  console.log(res.status + " | " + name + " | " + email + " | " + detail.slice(0, 70));
}

/* ── Dry run: render previews, send nothing ───────────────────────────── */
if (MODE === "dry") {
  mkdirSync(PREVIEW_DIR, { recursive: true });
  const logoData = "data:image/png;base64," + readFileSync(LOGO_PATH).toString("base64");
  console.log("DRY RUN — no emails will be sent.\n");
  for (const c of targets()) {
    const b = build(c.name);
    const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const file = join(PREVIEW_DIR, "wave3-" + slug + ".html");
    writeFileSync(file, b.html.replace(new RegExp("cid:" + LOGO_CID, "g"), logoData));
    console.log("  " + c.name.padEnd(22) + c.emails.join(", "));
    console.log("  " + " ".repeat(22) + "subject: " + b.subject);
    console.log("  " + " ".repeat(22) + "preview: " + file + "\n");
  }
  console.log("To test one mail to yourself:  node outreach/send-wave3.mjs --test --confirm-send");
  process.exit(0);
}

/* ── Test: one email, to your own address only ────────────────────────── */
if (MODE === "test") {
  console.log("TEST — sending a single copy to " + BCC + " only.\n");
  await send(COMPANIES[0].name, BCC, ["test"]);
  process.exit(0);
}

/* ── Send ─────────────────────────────────────────────────────────────── */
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

