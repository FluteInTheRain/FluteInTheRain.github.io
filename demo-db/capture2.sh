#!/usr/bin/env bash
# Usage: bash demo-db/capture2.sh <NN>
# Two-session demo: runs demo-db/<NN>-*.steps against a fresh database demo_<NN> and writes demo-db/out/<NN>.txt
# Steps file: one statement per line, prefixed "A: " or "B: " (the session that runs it). Lines starting with "--"
# and blank lines are skipped; a first line "-- needs: bulk" loads bulk.sql. Each step is echoed as "A> sql",
# then the driver waits step_wait seconds and prints whatever each session printed since, labelled "A|" / "B|".
# A statement that blocks shows no output at its own step; its result appears under the step that releases it.
set -euo pipefail

NN="${1:?usage: capture2.sh <NN>}"
cd "$(dirname "$0")/.."
DIR=demo-db
STEPS=$(ls "$DIR/$NN"-*.steps | head -n 1)
# a header line "-- step_wait: 1.5" sets the pause per step (default 0.8 s); use > deadlock_timeout (1 s) for deadlock demos
WAIT=$(sed -n 's/^-- step_wait: *\([0-9.]*\).*/\1/p' "$STEPS" | head -n 1); WAIT="${WAIT:-0.8}"
DB="demo_$NN"
DC=(docker compose -f "$DIR/compose.yml")

"${DC[@]}" up -d --wait >/dev/null 2>&1
psql_on() { local db="$1"; shift; "${DC[@]}" exec -T db psql -X -q -v ON_ERROR_STOP=1 -P pager=off -U postgres -d "$db" "$@"; }
psql_on demo -c "DROP DATABASE IF EXISTS $DB WITH (FORCE);" 2>&1 | grep -v "does not exist, skipping" >&2 || true
psql_on demo -c "CREATE DATABASE $DB;" >/dev/null
psql_on "$DB" < "$DIR/schema.sql" >/dev/null
if head -n 1 "$STEPS" | grep -q '^-- needs: bulk'; then psql_on "$DB" < "$DIR/bulk.sql" >/dev/null; fi

TMP=$(mktemp -d)
trap 'exec 3>&- 4>&- 2>/dev/null; kill $(jobs -p) 2>/dev/null; rm -rf "$TMP"' EXIT
mkfifo "$TMP/a.in" "$TMP/b.in"
: > "$TMP/a.out"; : > "$TMP/b.out"
# -X no psqlrc, -q quiet, no ON_ERROR_STOP: errors are part of the story
"${DC[@]}" exec -T db sh -c "psql -X -q -P pager=off -U postgres -d $DB 2>&1" < "$TMP/a.in" >> "$TMP/a.out" &
"${DC[@]}" exec -T db sh -c "psql -X -q -P pager=off -U postgres -d $DB 2>&1" < "$TMP/b.in" >> "$TMP/b.out" &
exec 3> "$TMP/a.in" 4> "$TMP/b.in"
sleep 1

seen_a=0; seen_b=0; out="$DIR/out/$NN.txt"; mkdir -p "$DIR/out"; : > "$out"
flush() {
  local n
  n=$(wc -c < "$TMP/a.out"); if [ "$n" -gt "$seen_a" ]; then tail -c +$((seen_a + 1)) "$TMP/a.out" | sed 's/^/A| /' >> "$out"; seen_a=$n; fi
  n=$(wc -c < "$TMP/b.out"); if [ "$n" -gt "$seen_b" ]; then tail -c +$((seen_b + 1)) "$TMP/b.out" | sed 's/^/B| /' >> "$out"; seen_b=$n; fi
}
while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in ''|--*) continue ;; esac
  who="${line%%:*}"; sql="${line#*: }"
  echo "$who> $sql" >> "$out"
  if [ "$who" = A ]; then printf '%s\n' "$sql" >&3; else printf '%s\n' "$sql" >&4; fi
  sleep "$WAIT"; flush
done < "$STEPS"
exec 3>&- 4>&-
sleep "$WAIT"; wait 2>/dev/null || true; flush
cat "$out"
