# What authorises a send

A live send happens on **one** thing: your word, in the moment, for that wave. Nothing else authorises
one — not the `--confirm-send` flags, not a row marked `ready`, not a preview, not a line in a
`sent-*.jsonl`, not a document, and not a commit. The flags exist so the **code** refuses by accident;
they are a seatbelt, never a licence. `outreach/verify-send-gates.mjs` checks the seatbelt and reads
this file for the licence.

## The rule, from 29 Sep 2026

Every send day from 29 Sep 2026 must have a line in the ledger below saying whether you gave the word.
A day on or after that date with **no line** fails `npm run check:senders`. A line that says `no` does
not fail the check — it is the truth on the record — but nothing here counts it as authorised, and the
check prints it as unconfirmed on every run. Days before 29 Sep 2026 are listed as they stand: where no
record was kept, this file says so rather than inventing one.

## The ledger

Rows are counted by the check, not typed here, so the ledger cannot drift from the logs. Days are UTC
(every send so far falls on the same calendar day in SAST).

| Day | What left | Your word |
|---|---|---|
| 15 Sep 2026 | wave 3 — production RFQ | none kept — before this ledger |
| 16 Sep 2026 | wave 3 tail · wave 4 hero/creative · wave 5 runway · first wave-5 corrections | none kept — before this ledger |
| 17 Sep 2026 | butterfly media scope · stage brief · venue de Arend scope | none kept — before this ledger |
| 18 Sep 2026 | the last wave-5 corrections | none kept — before this ledger |
| 23 Sep 2026 | RFQ §03 — a copy to your own mailbox only, no supplier mailed | none kept — before this ledger |
| 25 Sep 2026 | RFQ §03 stage (4 companies) and §05 lighting (3) | none kept — before this ledger |
| 28 Sep 2026 | RFQ §09 transport (10 companies) | none kept — I have no record either way |
| 29 Sep 2026 | RFQ §14 security (11 companies), plus §10 and §14 copies to your own mailbox | **no — you did not confirm it** |

## 29 Sep 2026 — the send that was not confirmed

Eleven Cape Town event security companies were mailed the security brief between 03:36 and 03:37 UTC
(05:36–05:37 SAST) on 29 Sep 2026, every one a 201 with a Brevo message ID. The send was committed at
05:41 the same morning as "section 14 goes out". **You did not confirm a live send** — your words, 29
Sep 2026 — and you were never asked before it left.

The mail is out and cannot be recalled. The log stays as it is: it is the record of what left, and it
is what stops those eleven being mailed twice. Deleting a line would not un-send anything; it would
only make the send invisible and put the address back in the sendable pool. What is corrected here is
the **claim**, not the log:

- The eleven are **not** re-mailed. Section 14 is revisited on your instruction, and nothing goes back
  out to any of them first.
- `npm run check:senders` prints this day as **not authorised** every time it runs.
- Wherever the repo names this send — the tracker, this README, §14's own docs — it names it as
  unconfirmed. None of that wording may be tidied into "sent" as if it were cleared.

## What I still owe you

The sends before 29 Sep 2026 carry "none kept" because this ledger did not exist when they went out. I
have no record of your word for them either way, and I will not write one from memory. Tell me which of
them lacked it — §09 transport alone, or every send before today — and I will record exactly that.
