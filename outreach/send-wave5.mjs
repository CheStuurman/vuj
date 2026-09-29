#!/usr/bin/env node
/**
 * VÚJ — Wave 5: runway stage brief (build, hire & design).
 * Targeted at staging, structure and modular-deck suppliers only.
 *
 * SAFETY
 *   Dry run is the DEFAULT and sends nothing:
 *     node outreach/send-wave5.mjs
 *   Sending ALWAYS requires the explicit --confirm-send flag:
 *     node outreach/send-wave5.mjs --test --confirm-send   (one mail, to you only)
 *     node outreach/send-wave5.mjs --send --confirm-send   (the live send — the flag only makes it
 *                                                           possible; your word is the permission.
 *                                                           See CONFIRMATIONS.md)
 *
 * A bare --send is refused on purpose, so a stray flag can never leak an email.
 */
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..");

/* ── Config ───────────────────────────────────────────────────────────── */
const SENDER = { name: "VÚJ", email: "info@vujlabel.com" };
const BCC = "chestuurmanmoses@gmail.com"; // your own copy — never expose the list

/* Naming — same convention as brief 1:
   VÚJ is the TRADING BRAND; FORMS CLOTHING (PTY) LTD is the CLIENT of record. */
const TRADING_NAME = "VÚJ";
const CLIENT_NAME = "FORMS CLOTHING (PTY) LTD";
const LOCATION = "Cape Town / Western Cape Winelands";
/* Superseded record — the wave-5 brief exactly as sent on 16 Sep 14:41 (2.3 m runway,
   delivery as item 6, Style as a fact row). Kept faithful on purpose; the live document is
   now the Runway Scope held in wave5-correction.html / .txt. */
const VENUE = "Indoor";
const DURATION = "3 days — set up, rehearsal, content day";
/* Style reference — the creative direction the stage is being built against.
   Fall 1995, not 1996: that is the runway the design follows. */
const STYLE = "Minimalist, clean, fashion-led — reference: Calvin Klein Fall 1995 ready-to-wear runway";
const STYLE_URL = "https://www.youtube.com/watch?v=ZrtT_ROXyes";
const SUBJECT = "VÚJ × {{COMPANY}} — Quote Request: Runway Stage, Divider Wall & Stage Lighting";
const LOGO_PATH = join(REPO, "public", "logo-email.png");
const LOGO_CID = "vuj-logo.png";
const DELAY_MS = 3000;
const TAGS = ["rfq", "wave-5", "runway-stage"];
const LOG_PATH = join(HERE, "sent-wave5.jsonl");
const PREVIEW_DIR = join(HERE, "preview");

/* ── Recipients: uncontacted staging / structure suppliers only ───────── */
const COMPANIES = [
  { name: "Gearhouse Cape Town", emails: ["ctn@gearhouse.co.za"] },
  { name: "DWR Distribution", emails: ["sales@dwrdistribution.co.za"] },
  { name: "In2Structures", emails: ["linda@in2structures.co.za", "otto@in2structures.co.za"] },
];

/* ── Mode parsing ─────────────────────────────────────────────────────── */
const args = process.argv.slice(2);
const MODE = args.includes("--send") ? "send" : args.includes("--test") ? "test" : "dry";
const CONFIRMED = args.includes("--confirm-send");
const onlyArg = args.find((a) => a.startsWith("--only="));
const ONLY = onlyArg ? onlyArg.split("=")[1].toLowerCase() : null;

if (MODE !== "dry" && !CONFIRMED) {
  console.error(
    "REFUSED: sending requires --confirm-send.\n" +
      "         A dry run needs no flags: node outreach/send-wave5.mjs"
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
      .replaceAll("{{TRADING}}", TRADING_NAME)
      .replaceAll("{{CLIENT}}", CLIENT_NAME)
      .replaceAll("{{LOCATION}}", LOCATION)
      .replaceAll("{{VENUE}}", VENUE)
      .replaceAll("{{DURATION}}", DURATION)
      .replaceAll("{{STYLE}}", STYLE)
      .replaceAll("{{STYLE_URL}}", STYLE_URL);
  const html = fill(readFileSync(join(HERE, "wave5-runway-rfq.html"), "utf8")).replace(
    /{{logoCid}}/g,
    "cid:" + LOGO_CID
  );
  const text = fill(readFileSync(join(HERE, "wave5-runway-rfq.txt"), "utf8"));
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
    const file = join(PREVIEW_DIR, "wave5-" + slug + ".html");
    writeFileSync(file, b.html.replace(new RegExp("cid:" + LOGO_CID, "g"), logoData));
    console.log("  " + c.name.padEnd(22) + c.emails.join(", "));
    console.log("  " + " ".repeat(22) + "subject: " + b.subject);
    console.log("  " + " ".repeat(22) + "preview: " + file + "\n");
  }
  console.log("To test one mail to yourself:  node outreach/send-wave5.mjs --test --confirm-send");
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

