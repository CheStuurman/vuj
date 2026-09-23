#!/bin/bash
# VÚJ — scheduled send of the Runway Scope to CCPP.
#
# Fired by launchd job com.vuj.wave5-correction-9am at 09:00 SAST on 17 Sep 2026
# (and, if that attempt fails, once each following morning until it either
# succeeds or the CANCEL file is put in place).
#
# Guards, in order:
#   1. CANCEL file present            -> nothing is sent
#   2. address already in the log 2xx -> nothing is sent (no double mail, ever)
#   3. otherwise                      -> the real send runs
# After a 2xx the agent disables itself, so a successful send fires exactly once.
#
# Kill switch:  touch /Users/user/vuj/outreach/scheduled/CANCEL
# Selftest:     VUJ_SCHEDULE_SELFTEST=1 bash <this file>   (dry run only, no mail)
set -uo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

REPO="/Users/user/vuj"
DIR="$REPO/outreach/scheduled"
LOGDIR="$DIR/logs"
LOG="$LOGDIR/send-$(date +%Y-%m-%d-%H%M).log"
LOCK="$DIR/.send.lock"
AGENT="com.vuj.wave5-correction-9am"
PLIST="$HOME/Library/LaunchAgents/$AGENT.plist"
ADDRESSES=("hendi.s@ccppgroup.com" "nicci@deliciousfilms.tv")
SEND_LOG="$REPO/outreach/sent-wave5-correction.jsonl"

mkdir -p "$LOGDIR"
log() { printf '%s | %s\n' "$(date '+%Y-%m-%d %H:%M:%S %Z')" "$*" | tee -a "$LOG"; }

# 2xx logged for an address means that mail is out and must not be sent again
logged2xx() {
  [ -f "$SEND_LOG" ] && grep -F "\"$1\"" "$SEND_LOG" 2>/dev/null | grep -q '"status":2'
}

log "wrapper started (pid $$, parent $PPID)"
cd "$REPO" || { log "cannot cd to $REPO — aborting"; exit 1; }

# one run at a time, so a kickstart and the timer cannot overlap
if ! mkdir "$LOCK" 2>/dev/null; then
  log "another run holds $LOCK — exiting without doing anything"
  exit 0
fi
trap 'rmdir "$LOCK" 2>/dev/null' EXIT

# 1. kill switch
if [ -e "$DIR/CANCEL" ]; then
  log "CANCEL file present — NOTHING SENT. Remove $DIR/CANCEL to re-arm."
  exit 0
fi

# 2. already sent? (a 2xx per address means that recipient should be skipped)
pending=0
for a in "${ADDRESSES[@]}"; do
  if logged2xx "$a"; then
    log "already logged 2xx for $a — will be skipped (idempotent guard)"
  else
    pending=1
  fi
done
if [ "$pending" = 0 ]; then
  log "every address already 2xx — NOTHING SENT"
  exit 0
fi

# 3a. selftest: prove the plumbing without mailing anybody
if [ "${VUJ_SCHEDULE_SELFTEST:-0}" = "1" ]; then
  log "SELFTEST — running the dry run only (no --send flags, no mail)"
  node "$REPO/outreach/send-wave5-correction.mjs" >>"$LOG" 2>&1
  rc=$?
  log "selftest finished, rc=$rc"
  exit $rc
fi

# 3b. the send itself
log "sending the Runway Scope to: ${ADDRESSES[*]}"
log "command: node outreach/send-wave5-correction.mjs --send --confirm-send --confirm-supplier-send"
node "$REPO/outreach/send-wave5-correction.mjs" --send --confirm-send --confirm-supplier-send >>"$LOG" 2>&1
rc=$?
log "node exited rc=$rc"

allok=1
for a in "${ADDRESSES[@]}"; do
  if logged2xx "$a"; then
    log "logged 2xx for $a"
  else
    log "NO 2xx for $a — it will be retried tomorrow"
    allok=0
  fi
done

if [ "$allok" = 1 ]; then
  log "every address logged 2xx — disabling $AGENT so it cannot fire again"
  launchctl bootout "gui/$(id -u)/$AGENT" >>"$LOG" 2>&1 \
    || launchctl unload -w "$PLIST" >>"$LOG" 2>&1 \
    || log "could NOT disable the agent — remove $PLIST by hand"
  log "schedule disarmed. Mail is out and logged in $SEND_LOG"
else
  log "at least one recipient has no 2xx — the schedule stays armed for another morning. Check this log."
fi
exit 0
