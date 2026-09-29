# What authorises a send

A live send happens on **one** thing: your word, in the moment, for that wave. Nothing else authorises
one — not the `--confirm-send` flags, not a row marked `ready`, not a preview, not a line in a
`sent-*.jsonl`, not a document, and not a commit. The flags exist so the **code** refuses by accident;
they are a seatbelt, never a licence. `outreach/verify-send-gates.mjs` checks the seatbelt and reads
this file for the licence.

## The rule, from 29 Sep 2026

Every send day must have a line in the ledger below saying where its word came from. Three values:

- **`yes`** — you said to send it, and the line names the day you said it. Only this authorises a send.
- **`sent`** — it left, and you have since ruled that it stays sent. A record of your ruling, not of a
  word given before the mail went out.
- **`no`** — it left and you did not confirm it. Nothing here counts it as authorised, and the check
  prints it as unconfirmed on every run.

A send day from 29 Sep 2026 on with **no line at all** fails `npm run check:senders`. Days before that
date are listed as they stand. On 29 Sep 2026 you ruled on the past — *"leave them as sent"* — so every
day before 29 Sep reads `sent`, and only §14 reads `no`.


## The ledger

Rows are counted by the check, not typed here, so the ledger cannot drift from the logs. Days are UTC
(every send so far falls on the same calendar day in SAST).

| Day | What left | Your word |
|---|---|---|
| 15 Sep 2026 | wave 3 — production RFQ | sent — left as sent by your ruling, 29 Sep |
| 16 Sep 2026 | wave 3 tail · wave 4 hero/creative · wave 5 runway · first wave-5 corrections | sent — left as sent by your ruling, 29 Sep |
| 17 Sep 2026 | butterfly media scope · stage brief · venue de Arend scope | sent — left as sent by your ruling, 29 Sep |
| 18 Sep 2026 | the last wave-5 corrections | sent — left as sent by your ruling, 29 Sep |
| 23 Sep 2026 | RFQ §03 — a copy to your own mailbox only, no supplier mailed | sent — left as sent by your ruling, 29 Sep |
| 25 Sep 2026 | RFQ §03 stage (4 companies) and §05 lighting (3) | sent — left as sent by your ruling, 29 Sep |
| 28 Sep 2026 | RFQ §09 transport (10 companies) | sent — left as sent by your ruling, 29 Sep |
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

## Your ruling, 29 Sep 2026

Asked which earlier sends to record as unconfirmed, you said: **"leave them as sent."** So every day
before 29 Sep is recorded that way. That is a ruling on what already left: it does not put a word in the
record that was not given before the mail went out, and it authorises nothing new. §14 stays flagged,
because that send is the one this file exists for — one word from you changes it.
