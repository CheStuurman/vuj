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
 *   3. Where a sender documents a second flag for a real supplier send, it also
 *      runs the half-confirmed case (`--send --confirm-send`) and requires that to
 *      be refused too. A sender with only one gate is never run half-confirmed,
 *      because for those the single flag IS the send.
 *   4. It hashes every file in outreach/preview/ and every sent-*.jsonl under
 *      outreach/ before and after, so "the refusals wrote nothing" is measured
 *      rather than promised.
 *   5. It reads the app routes that can reach Brevo, and requires each of them to
 *      be gated too — by an explicit confirmation in the request, or by a payment
 *      that has already been verified.
 *
 * WHAT IT DELIBERATELY DOES NOT DO
 *   It does not run a dry run. A dry run rewrites the previews, and the previews
 *   in outreach/preview/ are the record of what was actually mailed — rfq-03-*
 *   and rfq-14-* are byte-identical to the mails those sections sent, and a
 *   rebuild would destroy that record. The dry default is checked by reading the
 *   source, never by running it.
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
    if (info.secondGate) notes.push("a real send needs a second flag");
    else notes.push("one gate only — documented as the real send");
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

console.log("");
if (failures) {
  console.log(failures + " gate(s) do not hold — nothing here sends, but fix this before the next wave.");
  process.exit(1);
}
console.log("Every gate holds: no sender and no route can send an email without an explicit confirmation.");
process.exit(0);

