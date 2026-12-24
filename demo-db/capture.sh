#!/usr/bin/env bash
# Usage: bash demo-db/capture.sh <NN>
# Runs demo-db/<NN>-*.sql against a freshly seeded database and writes demo-db/out/<NN>.txt
# Each post gets its own database (demo_<NN>), so captures of different posts can run at the same time.
set -euo pipefail

NN="${1:?usage: capture.sh <NN>}"
cd "$(dirname "$0")/.."
DIR=demo-db
FILE=$(ls "$DIR/$NN"-*.sql | head -n 1)

docker compose -f "$DIR/compose.yml" up -d --wait >/dev/null 2>&1

DB="demo_$NN"
psql_on() {
  local db="$1"; shift
  docker compose -f "$DIR/compose.yml" exec -T db \
    psql -X -q -v ON_ERROR_STOP=1 -P pager=off -U postgres -d "$db" "$@"
}

# fresh database every run, so the script is safe to repeat
psql_on demo -c "DROP DATABASE IF EXISTS $DB WITH (FORCE);" 2>&1 | grep -v "does not exist, skipping" >&2 || true
psql_on demo -c "CREATE DATABASE $DB;" >/dev/null
psql_on "$DB" < "$DIR/schema.sql" >/dev/null
# posts 8-11 start their file with "-- needs: bulk" to get the 1M-order data set
if head -n 1 "$FILE" | grep -q '^-- needs: bulk'; then
  psql_on "$DB" < "$DIR/bulk.sql" >/dev/null
fi

mkdir -p "$DIR/out"
# stderr is merged inside the container so errors stay in order with query output
docker compose -f "$DIR/compose.yml" exec -T db sh -c \
  "psql -X -q -v ON_ERROR_STOP=1 -P pager=off -U postgres -d $DB 2>&1" \
  < "$FILE" > "$DIR/out/$NN.txt"
cat "$DIR/out/$NN.txt"
