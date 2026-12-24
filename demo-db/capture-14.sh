#!/usr/bin/env bash
# Usage: bash demo-db/capture-14.sh
# Post 14 (db-recovery): a crash demo that needs its OWN throwaway PostgreSQL container
# (never the shared demo-db one). Steps come from demo-db/14-recovery.sql ("-- step: name" blocks).
# Flow: start container, load schema.sql, show WAL records of one insert (pg_waldump), CHECKPOINT,
# one committed and one uncommitted insert, SIGKILL the container, restart it, read the recovery log,
# and show which rows survived. Writes demo-db/out/14.txt; the container is removed on exit.
# Variable parts are normalised by the sed commands below: log timestamps and pids, the commit
# timestamp in pg_waldump, the "system usage" CPU figures, and the "prev" LSN column.
set -euo pipefail
cd "$(dirname "$0")/.."
DIR=demo-db
SQL="$DIR/14-recovery.sql"
C=demo-db-crash14
OUT="$DIR/out/14.txt"
mkdir -p "$DIR/out"

cleanup() { kill $(jobs -p) 2>/dev/null || true; docker rm -f "$C" >/dev/null 2>&1 || true; }
trap cleanup EXIT
docker rm -f "$C" >/dev/null 2>&1 || true

psql_c() { docker exec -i "$C" psql -X -q -v ON_ERROR_STOP=1 -P pager=off -U postgres -d demo "$@"; }
wait_ready() { until docker exec "$C" pg_isready -U postgres -h 127.0.0.1 >/dev/null 2>&1; do sleep 0.5; done; }
# text of one "-- step: name" block
step() { awk -v n="$1" '/^-- step: /{on = ($3 == n); next} on' "$SQL"; }

docker run -d --name "$C" -e POSTGRES_PASSWORD=demo -p 127.0.0.1:55434:5432 postgres:17 >/dev/null
# the image restarts the server once after initdb; wait until it has answered twice in a row, a second apart
wait_ready; sleep 2; wait_ready
docker exec "$C" psql -X -q -U postgres -c "CREATE DATABASE demo;" >/dev/null
psql_c < "$DIR/schema.sql" >/dev/null

: > "$OUT"
say() { printf '%s\n' "$*" >> "$OUT"; }

say "== settings =="
step settings | psql_c >> "$OUT"

say "== wal_insert =="
# the step ends in \gset variables; the extra lines below write them to a file inside the container for pg_waldump
{ step wal_insert; echo '\o /tmp/lsn.txt'; echo '\pset format unaligned'; echo '\pset tuples_only on'; echo "SELECT :'before_lsn' || ' ' || :'after_lsn';"; } | psql_c >> "$OUT"
read -r BEFORE AFTER < <(docker exec "$C" cat /tmp/lsn.txt)
FILE=$(docker exec "$C" psql -X -At -U postgres -d demo -c "SELECT pg_walfile_name('$AFTER')")
say "== waldump =="
say "\$ pg_waldump -p \$PGDATA/pg_wal -s <before> -e <after> $FILE"
docker exec "$C" sh -c "pg_waldump -p \$PGDATA/pg_wal -s $BEFORE -e $AFTER $FILE" \
  | sed -E 's/ +len \(rec\/tot\): +([0-9]+)\/ *[0-9]+/ len=\1/; s/, prev [0-9A-F]+\/[0-9A-F]+//; s/, flags: 0x00//; s/(COMMIT) [0-9-]+ [0-9:.]+ UTC/\1 <timestamp>/' >> "$OUT"

say "== checkpoint =="
step checkpoint | psql_c >> "$OUT"
step committed | psql_c >> "$OUT"
say "== dirty =="
step dirty | psql_c >> "$OUT"
CKPT_REDO=$(docker exec "$C" psql -X -At -U postgres -d demo -c "SELECT redo_lsn FROM pg_control_checkpoint()")

# an open transaction with an uncommitted insert: keep a psql session alive in the background
( step uncommitted; sleep 600 ) | docker exec -i "$C" psql -X -q -U postgres -d demo >/dev/null 2>&1 &
sleep 1.5

say "== crash =="
say "\$ docker kill $C        # SIGKILL: no shutdown, no final checkpoint"
docker kill "$C" >/dev/null
docker start "$C" >/dev/null
wait_ready
say "\$ docker start $C; docker logs $C"
LOGS=$(docker logs "$C" 2>&1)
START=$(printf '%s\n' "$LOGS" | grep -n 'database system was interrupted' | tail -n 1 | cut -d: -f1)
printf '%s\n' "$LOGS" | tail -n +"$START" \
  | grep -E 'not properly shut down|redo starts|redo done|ready to accept connections' \
  | sed -E 's/^[0-9-]+ [0-9:.]+ UTC \[[0-9]+\] //; s/ system usage:.*//' >> "$OUT"
# the redo start point must be the checkpoint's redo location we read before the crash
grep -q "redo starts at $CKPT_REDO" "$OUT" || { echo "redo start != checkpoint redo ($CKPT_REDO)" >&2; exit 1; }

say "== after_restart =="
step after_restart | psql_c >> "$OUT"
cat "$OUT"
