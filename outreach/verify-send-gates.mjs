#!/usr/bin/env node
/**
 * VÚJ — every send gate in this repo, checked instead of assumed.
 *
 * Every wave's sender was written to the same rule by hand: a dry run is the
 * default, and no email leaves without an explicit confirmation on the command
 * line. Nine senders later that rule exists nine times over, and the one thing a
 * rushed edit or a copy-paste of an older wave can quietly lose is exactly the
 * refusal at the top of the file — the flags still work, and the mail goes out.
 * This script proves the refusals are still there. It is safe to run at any time.
 *
 * HOW IT KNOWS, WITHOUT SENDING ANYTHING
 *   1. It reads each sender and checks the ORDER of the statements. The refusal
 *      must sit above the one fetch to api.brevo.com/v3/smtp/email and above the
 *      append to the send log, so no combination of flags can reach the network
 *      or the log by falling past a check that moved.
 *   2. It starts each sender in a mode that MUST refuse — a bare `--send`, and a
 *      bare `--test` — and requires a non-zero exit with the refusal on stderr.
 *   3. Where a sender documents a second flag for a supplier send, it also runs the
 *      half-confirmed case (`--send --confirm-send`) and requires that to be refused
 *      too. A sender with only one gate is never run half-confirmed, because for
 *      those the single flag reaches the send. Either way the flags are a seatbelt,
 *      not a licence — see point 6.
 *   4. It hashes every file in outreach/preview/ and every sent-*.jsonl under
 *      outreach/ before and after, so "the refusals wrote nothing" is measured
 *      rather than promised.
 *   5. It reads the app routes that can reach Brevo, and requires each of them to
 *      be gated too — by an explicit confirmation in the request, or by a payment
 *      that has already been verified.
 *   6. It reads outreach/CONFIRMATIONS.md, the only place that says who gave the
 *      word for what, and prints every send day beside it — distinguishing a word
 *      given before the mail left from a send you have since ruled stays sent. A
 *      log proves a mail left; it proves nothing about permission, and this script
 *      never reads one as if it did.
 *
 * WHAT IT DELIBERATELY DOES NOT DO
 *   It does not run a dry run. A dry run rewrites the previews, and the previews in
 *   outreach/preview/ are the record of what those sections would carry — rfq-03-*
 *   and rfq-14-* are byte-identical to the mails those sections sent, and a rebuild
 *   would destroy that record. The dry default is checked by reading the source,
 *   never by running it.
 *   It sends nothing, and needs no API key: the only modes it ever starts are the
 *   ones that exit before the first line of network code.
 *
 *   node outreach/verify-send-gates.mjs     exit 0 when every gate holds
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUTREACH = join(REPO, "outreach");
const PREVIEW = join(OUTREACH, "preview");
const APP = join(REPO, "app");

const ok = (s) => "  ok   " + s;
const bad = (s) => "  FAIL " + s;
const warn = (s) => "  !!   " + s;
const plain = (s) => "  ·    " + s;

/* ── what counts as a sender ─────────────────────────────────────────────── */
/* A missing folder must read as "nothing found" so the counter checks below can
   report it, rather than throwing halfway through the walk. */
const list = (dir) => {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
};

const SENDERS = [];
(function walk(dir) {
  for (const name of list(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name !== "node_modules" && name !== "preview") walk(full);
    } else if (/^send-.*\.mjs$/.test(name)) SENDERS.push(full);
  }
})(OUTREACH);
SENDERS.sort();

/* ── the fingerprint: what a refusal must leave untouched ────────────────── */
function fingerprint() {
  const out = new Map();
  const add = (file) => {
    const buf = readFileSync(file);
    out.set(
      relative(REPO, file),
      createHash("sha1").update(buf).digest("hex") + ":" + buf.length
    );
  };
  for (const name of list(PREVIEW)) {
    if (name.endsWith(".html")) add(join(PREVIEW, name));
  }
  (function walk(dir) {
    for (const name of list(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) {
        if (name !== "preview" && name !== "node_modules") walk(full);
      } else if (/^sent-.*\.jsonl$/.test(name)) add(full);
    }
  })(OUTREACH);
  return out;
}

/* ── read one sender and say where its gates sit ─────────────────────────── */
function inspect(file) {
  const src = readFileSync(file, "utf8");
  const lines = src.split("\n");
  const at = (re) => lines.findIndex((line) => re.test(line));
  return {
    file,
    dryDefault: /const MODE = args\.includes\("--send"\)\s*\?\s*"send"\s*:\s*args\.includes\("--test"\)\s*\?\s*"test"\s*:\s*"dry"/.test(src),
    confirmFlag: /--confirm-send/.test(src),
    refusal: at(/REFUSED|SUPERSEDED = /),
    fetch: at(/api\.brevo\.com\/v3\/smtp\/email/),
    log: at(/appendFileSync\(/),
    secondGate: /--confirm-supplier-send|SUPERSEDED = /.test(src),
    superseded: /SUPERSEDED = /.test(src),
  };
}

/* ── start a sender in a mode that must refuse ───────────────────────────── */
function refuses(file, flags) {
  const run = spawnSync(process.execPath, [file, ...flags], {
    cwd: REPO, encoding: "utf8", timeout: 30000, env: { ...process.env },
  });
  const err = (run.stderr || "") + (run.stdout || "");
  return {
    flags,
    refused:
      run.status !== 0 &&
      (/REFUSED/i.test(err) || (/SUPERSEDED/i.test(err) && /--section=09|section 09/i.test(err))),
    status: run.status,
    said: err.trim().split("\n")[0] || "(silent)",
  };
}

/* ── the app side: every route that can reach Brevo ─────────────────────── */
function appRoutes() {
  const found = [];
  (function walk(dir) {
    for (const name of list(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/^route\.tsx?$/.test(name)) found.push(full);
    }
  })(APP);
  return found
    .filter((f) => /sendOrderConfirmationEmail|api\.brevo\.com/.test(readFileSync(f, "utf8")))
    .sort();
}

function judge(file) {
  const src = readFileSync(file, "utf8");
  const name = relative(REPO, file);
  if (!/smtp\/email|sendOrderConfirmationEmail/.test(src)) {
    return {
      name,
      ok: true,
      why: "no email sent — it writes a Brevo contact for a form the visitor submitted",
    };
  }
  /* The payment routes: the confirmation the customer gave is the payment, and it
     is only trusted after the gateway's own signature or verify call says so. */
  if (
    /(payfast|paystack)/.test(name) &&
    /(verifySignature|verifyAmount|verifyTransaction)/.test(src) &&
    /paid|payment/i.test(src)
  ) {
    return {
      name,
      ok: true,
      why: "sends only after the gateway verifies the payment — the confirmation is the payment",
    };
  }
  /* A route that can be asked to send on its own must ask for the confirmation by
     name, and must refuse outside production. */
  if (
    /CONFIRM\w*\s*=\s*"/.test(src) &&
    /"confirm"\s*:/.test(src) &&
    /export async function POST/.test(src) &&
    /\b(428|400|403)\b/.test(src) &&
    /NODE_ENV/.test(src)
  ) {
    return {
      name,
      ok: true,
      why: "sends only for a POST carrying the confirmation, and never in production",
    };
  }
  return {
    name,
    ok: false,
    why: "can send a real email with nothing asked of the caller",
  };
}

/* ── run it, then prove the run wrote nothing ───────────────────────────── */
console.log("VÚJ send gates — checked, not assumed\n");
console.log(SENDERS.length + " senders under outreach/, started only in the modes that must refuse\n");

const before = fingerprint();
let failures = 0;

for (const file of SENDERS) {
  const name = relative(REPO, file);
  const info = inspect(file);
  const problems = [];
  const notes = [];

  if (!info.dryDefault) problems.push("the default mode is not a dry run");
  if (!info.confirmFlag) problems.push("no --confirm-send flag exists in the file");
  if (info.refusal < 0) problems.push("no refusal message exists in the file");
  else {
    if (info.fetch >= 0 && info.refusal > info.fetch)
      problems.push("the refusal sits BELOW the Brevo fetch (line " + (info.refusal + 1) + " vs " + (info.fetch + 1) + ")");
    if (info.log >= 0 && info.refusal > info.log)
      problems.push("the refusal sits BELOW the send-log append (line " + (info.refusal + 1) + " vs " + (info.log + 1) + ")");
  }

  /* Only start a sender whose refusal is already proven to sit above its network
     and log lines. Everything else is reported from the source alone — a sender
     that failed its static checks is exactly the one not safe to poke. */
  if (problems.length === 0) {
    const cases = [["--send"], ["--test"]];
    if (info.secondGate) cases.push(["--send", "--confirm-send"]);
    for (const flags of cases) {
      const r = refuses(file, flags);
      if (!r.refused)
        problems.push("`" + flags.join(" ") + "` was NOT refused (exit " + r.status + "): " + r.said);
    }
    notes.push("refusal above the fetch");
    if (info.secondGate) notes.push("a live send needs a second flag in the code");
    else notes.push("one flag reaches the send — the flags are not the permission");
  } else {
    notes.push("never started, because the static checks above failed");
  }

  if (problems.length) {
    failures++;
    console.log(bad(name));
    for (const p of problems) console.log("         • " + p);
    console.log("");
  } else {
    console.log(ok(name));
    console.log("         " + notes.join(" · "));
  }
}

/* A walk that finds nothing must fail loudly: an empty list would otherwise print
   "every gate holds" about no code at all. */
if (!SENDERS.length) {
  failures++;
  console.log(bad("the walk found no senders under outreach/ — a bug in this check, not a clean repo"));
}

const after = fingerprint();
const changed = [];
for (const [k, v] of before) if (after.get(k) !== v) changed.push(k);
for (const k of after.keys()) if (!before.has(k)) changed.push(k);

console.log("");
if (changed.length) {
  failures++;
  console.log(bad("the refusals wrote something: " + changed.join(", ")));
} else {
  console.log(ok(before.size + " files in outreach/preview/ and every sent-*.jsonl: unchanged by the refusals"));
}

const routes = appRoutes();
if (!routes.length) {
  failures++;
  console.log(bad("no app route can reach Brevo — either the walk is wrong or the Brevo calls moved"));
}
console.log("\n" + routes.length + " app routes can reach Brevo\n");
for (const file of routes) {
  const verdict = judge(file);
  if (verdict.ok) console.log(ok(verdict.name + "\n         " + verdict.why));
  else {
    failures++;
    console.log(bad(verdict.name + "\n         " + verdict.why));
  }
}

/* ── the licence: a log records a send, it never authorises one ───────────── */
/* CONFIRMATIONS.md is the only place that says who gave the word for what. From
   RULE_START on, every send day must have a line there saying so. Before it, days
   are reported exactly as they stand — no record is invented for them. */
const RULE_START = "2026-09-29";
const LEDGER_FILE = join(OUTREACH, "CONFIRMATIONS.md");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const dayLabel = (ts) => {
  const d = new Date(ts);
  return (
    String(d.getUTCDate()).padStart(2, "0") +
    " " + MONTHS[d.getUTCMonth()] +
    " " + d.getUTCFullYear()
  );
};

function ledgerRows() {
  const found = new Map();
  let src;
  try {
    src = readFileSync(LEDGER_FILE, "utf8");
  } catch {
    return found;
  }
  for (const line of src.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").map((c) => c.trim());
    if (cells.length < 5) continue;
    if (!/^\d{2} [A-Z][a-z]{2} \d{4}$/.test(cells[1])) continue;
    found.set(cells[1], {
      what: cells[2],
      word: cells[cells.length - 2].replace(/\*/g, ""),
    });
  }
  return found;
}

function sendDays() {
  const logs = [];
  (function walk(dir) {
    for (const name of list(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) {
        if (name !== "preview" && name !== "node_modules") walk(full);
      } else if (/^sent-.*\.jsonl$/.test(name)) {
        const days = new Map();
        for (const line of readFileSync(full, "utf8").split("\n")) {
          if (!line.trim()) continue;
          let row;
          try {
            row = JSON.parse(line);
          } catch {
            continue;
          }
          const label = dayLabel(row.ts);
          const day = days.get(label) || {
            label,
            iso: new Date(row.ts).toISOString().slice(0, 10),
            rows: 0,
            sections: new Set(),
          };
          day.rows++;
          if (row.section) day.sections.add(row.section);
          days.set(label, day);
        }
        logs.push({ name: relative(REPO, full), days: [...days.values()] });
      }
    }
  })(OUTREACH);
  logs.sort((a, b) => a.name.localeCompare(b.name));
  return logs;
}

const LEDGER = ledgerRows();
const LOGS = sendDays();
let licensed = 0;   /* a word given before the mail left */
let leftAsSent = 0; /* left, and you have since ruled that it stays sent */
let unclaimed = 0;  /* no word for it, before or after */

console.log("\nWhat the logs record — and what a log cannot prove you authorised\n");
console.log("  ok = on record · !! = no word before it left · ·  = nothing in the ledger\n");

if (!LEDGER.size) {
  failures++;
  console.log(bad("outreach/CONFIRMATIONS.md carries no ledger rows — nothing says who authorised a send"));
}

for (const log of LOGS) {
  console.log("  " + log.name);
  for (const day of log.days) {
    const where =
      "   " + day.label + " · " + day.rows + " row" + (day.rows === 1 ? "" : "s") +
      (day.sections.size ? " · §" + [...day.sections].join(", §") : "");
    const entry = LEDGER.get(day.label);
    if (entry && /^yes\b/i.test(entry.word)) {
      licensed++;
      console.log(ok(where + " — a word before it left: " + entry.word));
    } else if (entry && /^sent\b/i.test(entry.word)) {
      leftAsSent++;
      console.log(ok(where + " — " + entry.word));
    } else if (entry && /^no\b/i.test(entry.word)) {
      unclaimed++;
      console.log(warn(where + " — no word before it left: " + entry.word));
    } else if (entry) {
      unclaimed++;
      console.log(warn(where + " — no word on record: " + entry.word));
    } else if (day.iso >= RULE_START) {
      failures++;
      console.log(bad(where + " — a send day on or after the rule with no line in the ledger"));
    } else {
      console.log(plain(where + " — before the rule, no ledger line"));
    }
  }
}

console.log("");
console.log(
  plain(
    "A log records what left. It is not permission. The send days above: " + licensed +
      " with a word given beforehand · " + leftAsSent + " sent and left as sent by your ruling · " +
      unclaimed + " with no word at all."
  )
);

console.log("");
if (failures) {
  console.log(failures + " gate(s) do not hold — nothing here sends, but fix this before the next wave.");
  process.exit(1);
}
console.log("Every gate holds — no sender and no route can send without an explicit confirmation in the code.");
console.log("");
console.log("The words are a different question, and the ledger above answers it. This check grants");
console.log("nothing: a live send happens on your word alone, recorded in outreach/CONFIRMATIONS.md.");
process.exit(0);


