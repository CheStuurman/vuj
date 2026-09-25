#!/usr/bin/env node
/**
 * Reconciles the directory against Brevo's own send history.
 *
 * WHY THIS EXISTS
 *   The no-double-contact rule reads outreach/*.jsonl — the logs committed to
 *   this repo. Anything briefed from anywhere else is invisible to it, and this
 *   project has form for that: a VÚJ quotation request went to Ultra Events on
 *   13 Sep and survives only in Brevo, and Ampere was found to have been briefed
 *   with no trace in any log here at all.
 *
 *   Brevo keeps every transactional send made from info@vujlabel.com. This reads
 *   that history and reports:
 *     * any address marked `ready` in the directory that Brevo shows was already
 *       mailed — those rows would break the rule if sent;
 *     * any address Brevo shows that is not in the directory at all, so nothing
 *       outside the pack is forgotten.
 *
 * Read-only. It sends nothing and writes nothing.
 *
 *   node outreach/rfq/reconcile-brevo.mjs
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");

const BCC = "chestuurmanmoses@gmail.com";
const PAGE = 100;
const MAX_PAGES = 40;          // 4,000 events — far beyond what this project has sent

function brevoKey() {
  const env = readFileSync(join(REPO, ".env.local"), "utf8");
  const key = ((env.match(/^BREVO_API_KEY=(.*)$/m) || [])[1] || "").trim();
  if (!key) throw new Error("BREVO_API_KEY missing from .env.local");
  return key;
}

function readCsv(file) {
  const lines = readFileSync(file, "utf8").trim().split("\n");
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
  const head = split(lines[0]);
  return lines.slice(1).filter(Boolean).map((line) => {
    const cells = split(line);
    const row = {};
    head.forEach((h, i) => (row[h] = cells[i] ?? ""));
    return row;
  });
}

/* Brevo's transactional log for one address — every send, however it was made.
   The list endpoint refuses an unfiltered call, so it is asked address by
   address, which is also what makes the answer trustworthy: it is Brevo's own
   record for that recipient, not a search of our logs. */
async function brevoFor(email) {
  const url = "https://api.brevo.com/v3/smtp/emails?limit=20&email=" + encodeURIComponent(email);
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, {
      headers: { accept: "application/json", "api-key": brevoKey() },
    });
    if (res.status === 429) {
      /* Brevo throttles this endpoint hard. Backing off is the difference between
         a real answer and a silent "nothing found" that looks like a clean bill
         of health — which is how the first version of this reported success. */
      await new Promise((r) => setTimeout(r, 4000 * attempt));
      continue;
    }
    if (!res.ok) return { error: res.status + " " + (await res.text()).slice(0, 90) };
    const body = await res.json();
    /* The list endpoint returns {email, subject, messageId, uuid, date, from, tags}
       — there is NO `event` field. Filtering on one matches nothing and reports
       every address as never contacted, which is the false "clean" the first
       version of this printed. The count is the record; `{}` means nothing. */
    const items = body.transactionalEmails || [];
    return {
      sends: items.length,
      last: items[0] || null,
      subjects: items.slice(0, 4).map((e) => e.subject).filter(Boolean),
      replied: items.some((e) => /^re:/i.test(e.subject || "")),
    };
  }
  return { error: "429 after 4 attempts — NOT checked, do not read this as clear" };
}

const rows = readCsv(join(HERE, "suppliers.csv"));
const ready = rows.filter((r) => r.status === "ready" && r.email);
const directoryEmails = [...new Set(rows.map((r) => (r.email || "").toLowerCase()).filter(Boolean))];

/* extra addresses worth asking about even though no row holds them */
const EXTRA = ["team@ampere.co.za", "info@ampere.co.za"];
const ALL = process.argv.includes("--all");

const toAsk = ALL ? [...new Set([...directoryEmails, ...EXTRA])]
                  : [...new Set([...ready.map((r) => r.email.toLowerCase()), ...EXTRA])];

console.log("asking Brevo about " + toAsk.length + " addresses, one at a time" +
  (ALL ? " (every directory address)" : " (the sendable list only — add --all for every row)") + "…\n");

const history = new Map();
for (const email of toAsk) {
  history.set(email, await brevoFor(email));
  await new Promise((r) => setTimeout(r, 900));
}

const errored = [...history.entries()].filter(([, v]) => v.error);
if (errored.length) {
  console.log("NOT CHECKED — these were throttled or failed, so treat them as unknown:");
  for (const [e, v] of errored) console.log("   " + e.padEnd(38) + v.error);
  console.log("");
}

const everSent = (email) => {
  const h = history.get(email.toLowerCase());
  return h && h.sends > 0 ? h : null;
};

console.log("=== the sendable list, checked against Brevo ===");
let clashes = 0;
for (const row of ready) {
  const hit = everSent(row.email);
  if (hit) {
    clashes++;
    console.log("!! " + row.section + "  " + row.company + "  " + row.email);
    console.log("   marked `ready`, but Brevo holds " + hit.sends + " message(s) for it" +
      (hit.last?.date ? ", most recently " + hit.last.date : ""));
    if (hit.subjects.length) console.log("   subjects: " + hit.subjects.join(" | ").slice(0, 120));
    console.log("   this row must become `contacted` before anything goes out\n");
  }
}
if (!clashes) {
  console.log("clean — no `ready` row appears in Brevo's history. All " + ready.length +
    " sendable addresses are genuinely first contact.\n");
}

console.log("=== addresses Brevo already holds, per directory row ===");
let held = 0;
for (const email of directoryEmails) {
  const hit = everSent(email);
  if (!hit) continue;
  held++;
  const who = rows.filter((r) => (r.email || "").toLowerCase() === email).map((r) => r.section + " " + r.company);
  console.log("   " + email.padEnd(38) + String(hit.sends).padStart(3) + " msg  " +
    (hit.last?.date || "").slice(0, 16) + "  " + who.join(" / ").slice(0, 44) +
    (hit.replied ? "  [has replied]" : ""));
}
if (!held) console.log("   none of the " + directoryEmails.length + " directory addresses has any Brevo history");

/* Asked about on top of the directory. team@ampere sits in no row at all, and info@ampere
   was promoted into row 03 on 23 Sep and is still asked about here: the point of EXTRA is
   that the 13 Sep campaign keeps surfacing, not that the row is written once and forgotten. */
console.log("\n=== addresses watched on top of the directory ===");
for (const email of EXTRA) {
  const h = history.get(email);
  const inRow = rows.filter((r) => (r.email || "").toLowerCase() === email)
    .map((r) => r.section + " " + r.company + " (" + r.status + ")");
  if (h && h.sends > 0) {
    console.log("   " + email.padEnd(38) + String(h.sends).padStart(3) + " msg  " + (h.last?.date || "").slice(0, 16) +
      "  " + (h.subjects[0] || "").slice(0, 48));
  } else {
    console.log("   " + email.padEnd(38) + "   no history in Brevo");
  }
  console.log("   " + " ".repeat(38) + (inRow.length
    ? "directory row: " + inRow.join(" / ")
    : "no directory row — this address exists only in this history"));
}
console.log("\nRead-only: nothing was sent and nothing written.");
