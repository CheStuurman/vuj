#!/usr/bin/env node
/**
 * VÚJ — Wave 5 follow-up: the Runway Scope, sent to CCPP and Delicious Films.
 * CCPP coordinates the production, so the scope goes to them; Delicious Films
 * (a wave-3 film company) was added as a second recipient on 17 Sep. The four
 * wave-5 stage suppliers are not in the live send list — their addresses stay
 * recorded in sent-wave5.jsonl. The mail is written as a clean, standalone scope:
 * it does not refer back to the earlier email or to what changed, so nothing
 * reads as a correction.
 *
 * SAFETY — this script mails real suppliers, so it carries a DOUBLE gate:
 *   Dry run is the DEFAULT and sends nothing:
 *     node outreach/send-wave5-correction.mjs
 *   Sending ALWAYS requires --confirm-send:
 *     node outreach/send-wave5-correction.mjs --test --confirm-send   (one mail, to you only)
 *   A real supplier send requires --confirm-send AND --confirm-supplier-send:
 *     node outreach/send-wave5-correction.mjs --send --confirm-send --confirm-supplier-send
 *
 * Either flag alone is refused on purpose, so a stray command cannot reach suppliers.
 *
 * The mail carries three inline images: the VÚJ logo and the two stage reference
 * renders in outreach/renders/ — the stage without seating and with seating, soft
 * grey deck, gloss finish, three-wing divider wall. They go out as attachments
 * with a Content-ID, so they render inside the mail and need no hosting. The dry
 * run writes them into the preview as data URIs, so the preview is self-contained.
 */
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..");

/* ── Config ───────────────────────────────────────────────────────────── */
const SENDER = { name: "VÚJ", email: "info@vujlabel.com" };
const BCC = "chestuurmanmoses@gmail.com"; // your own copy — never expose the list

const TRADING_NAME = "VÚJ";
const CLIENT_NAME = "FORMS CLOTHING (PTY) LTD";
const LOCATION = "Cape Town / Western Cape Winelands";
const VENUE = "De Arend Main Hall — 393.80 m²";
const DURATION = "3 days — setup, rehearsal, show day";
const STYLE = "Minimalist, clean, fashion-led — reference: Calvin Klein Fall 1995 ready-to-wear runway";
const STYLE_URL = "https://www.youtube.com/watch?v=ZrtT_ROXyes";
/* No "Re:" prefix and no reference to the earlier mail: this goes out as a clean,
   standalone scope for the brief we call the Runway Scope. */
const SUBJECT =
  "VÚJ × {{COMPANY}} — Runway Scope";
const LOGO_PATH = join(REPO, "public", "logo-email.png");
const LOGO_CID = "vuj-logo.png";
/* Reference renders — attached inline by CID, so no link is needed and they show
   in the mail body. Order matters: they are referenced as {{render1Cid}}/{{render2Cid}}. */
const RENDERS = ["runway-render-1.jpg", "runway-render-2.jpg"].map((file) => ({
  name: file,
  cid: file,
  mime: "image/jpeg",
  path: join(HERE, "renders", file),
}));
const DELAY_MS = 3000;
const TAGS = ["rfq", "wave-5", "runway-stage", "spec-update"];
const LOG_PATH = join(HERE, "sent-wave5-correction.jsonl");
const PREVIEW_DIR = join(HERE, "preview");

/* ── Recipients ─────────────────────────────────────────────────────────
   VÚJ is working with CCPP, and Delicious Films was added to this scope on
   17 Sep (asked for at 03:1x SAST) on the nicci@ address only, not the
   delicious@ one that wave 3 also carried. The four wave-5 staging suppliers
   are not recipients — their details stay recorded in runway-suppliers.md
   rather than sitting in the live send list. Each recipient is deduped
   separately against LOG_PATH, so adding a company mid-schedule cannot
   re-send to one that has already had the mail. */
const COMPANIES = [
  { name: "CCPP", emails: ["hendi.s@ccppgroup.com"] },
  { name: "Delicious Films", emails: ["nicci@deliciousfilms.tv"] },
];

/* ── Mode parsing ─────────────────────────────────────────────────────── */
const args = process.argv.slice(2);
const MODE = args.includes("--send") ? "send" : args.includes("--test") ? "test" : "dry";
const CONFIRMED = args.includes("--confirm-send");
const SUPPLIER_CONFIRMED = args.includes("--confirm-supplier-send");
const onlyArg = args.find((a) => a.startsWith("--only="));
const ONLY = onlyArg ? onlyArg.split("=")[1].toLowerCase() : null;
/* A deliberate re-send to ONE named address (a correction to a mail already sent).
   Without it, every logged address is skipped. It never bypasses the two confirm
   flags — a real supplier send still needs --confirm-send and --confirm-supplier-send. */
const RESEND = (() => {
  const a = args.find((x) => x.startsWith("--resend="));
  if (!a) return null;
  const v = a.split("=")[1].toLowerCase().trim();
  return v || null;
})();
if (argvHasResendFlagButEmpty()) {
  console.error("REFUSED: --resend needs an address — --resend=name@example.com");
  process.exit(1);
}
function argvHasResendFlagButEmpty() {
  return args.includes("--resend") || args.includes("--resend=");
}

if (MODE !== "dry" && !CONFIRMED) {
  console.error(
    "REFUSED: sending requires --confirm-send.\n" +
      "         A dry run needs no flags: node outreach/send-wave5-correction.mjs"
  );
  process.exit(1);
}

if (MODE === "send" && !SUPPLIER_CONFIRMED) {
  console.error(
    "REFUSED: this script mails real suppliers and needs a second, explicit flag.\n" +
      "         node outreach/send-wave5-correction.mjs --send --confirm-send --confirm-supplier-send\n" +
      "         (or use --test --confirm-send to send one copy to yourself only)"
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
  const inlineImages = (s) =>
    s
      .replace(/{{logoCid}}/g, "cid:" + LOGO_CID)
      .replaceAll("{{render1Cid}}", "cid:" + RENDERS[0].cid)
      .replaceAll("{{render2Cid}}", "cid:" + RENDERS[1].cid);
  const html = inlineImages(fill(readFileSync(join(HERE, "wave5-correction.html"), "utf8")));
  const text = fill(readFileSync(join(HERE, "wave5-correction.txt"), "utf8"));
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
  const renderData = RENDERS.map((r) => ({
    cid: r.cid,
    data: "data:" + r.mime + ";base64," + readFileSync(r.path).toString("base64"),
  }));
  const payloadKb =
    Math.round(
      (readFileSync(LOGO_PATH).length + RENDERS.reduce((n, r) => n + readFileSync(r.path).length, 0)) /
        1024
    );
  console.log("DRY RUN — no emails will be sent.");
  console.log(
    "Attachments: logo + " + RENDERS.length + " inline renders — " + payloadKb + " KB before encoding\n"
  );
  for (const c of targets()) {
    const b = build(c.name);
    const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const file = join(PREVIEW_DIR, "wave5-correction-" + slug + ".html");
    let preview = b.html.replace(new RegExp("cid:" + LOGO_CID, "g"), logoData);
    for (const r of renderData) preview = preview.split("cid:" + r.cid).join(r.data);
    writeFileSync(file, preview);
    console.log("  " + c.name.padEnd(22) + c.emails.join(", "));
    console.log("  " + " ".repeat(22) + "subject: " + b.subject);
    console.log("  " + " ".repeat(22) + "preview: " + file + "\n");
  }
  console.log(
    "To test one mail to yourself:  node outreach/send-wave5-correction.mjs --test --confirm-send"
  );
  process.exit(0);
}

/* ── Test: one email, to your own address only ──────────────────────────
   Renders the copy of the first matching recipient, so --only=ccpp tests
   exactly what CCPP would receive. Always addressed to you, never a supplier. */
if (MODE === "test") {
  const who = targets()[0];
  console.log(
    "TEST — one copy to " + BCC + " only, rendered as \"" + who.name + "\".\n"
  );
  await send(who.name, BCC, ["test"]);
  process.exit(0);
}

/* ── Send: requires BOTH --confirm-send and --confirm-supplier-send ───── */
const already = sentEmails();
if (RESEND) console.log("RE-SEND: --resend=" + RESEND + " — a logged address will be mailed again on purpose.\n");
for (const c of targets()) {
  for (const email of c.emails) {
    const isResend = RESEND && email.toLowerCase() === RESEND;
    if (already.has(email) && !isResend) {
      console.log("SKIP (already logged) | " + c.name + " | " + email);
      continue;
    }
    if (isResend && already.has(email)) console.log("RE-SENDING (logged) | " + c.name + " | " + email);
    await send(c.name, email, isResend ? ["correction"] : []);
    await new Promise((r) => setTimeout(r, DELAY_MS));
  }
}
