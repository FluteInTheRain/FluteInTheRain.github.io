#!/usr/bin/env bash
# Usage: bash demo-db/capture.sh <NN>
# Runs demo-db/<NN>-*.sql against a freshly seeded database and writes demo-db/out/<NN>.txt
set -euo pipefail

NN="${1:?usage: capture.sh <NN>}"
cd "$(dirname "$0")/.."
DIR=demo-db
FILE=$(ls "$DIR/$NN"-*.sql | head -n 1)

docker compose -f "$DIR/compose.yml" up -d --wait >/dev/null 2>&1

psql_db() {
  docker compose -f "$DIR/compose.yml" exec -T db \
    psql -X -q -v ON_ERROR_STOP=1 -P pager=off -U postgres -d demo "$@"
}

# fresh schema every run, so the script is safe to repeat
psql_db -c "SET client_min_messages = warning; DROP SCHEMA public CASCADE; CREATE SCHEMA public;" >/dev/null
psql_db < "$DIR/schema.sql" >/dev/null

mkdir -p "$DIR/out"
# stderr is merged inside the container so errors stay in order with query output
docker compose -f "$DIR/compose.yml" exec -T db sh -c \
  'psql -X -q -v ON_ERROR_STOP=1 -P pager=off -U postgres -d demo 2>&1' \
  < "$FILE" > "$DIR/out/$NN.txt"
cat "$DIR/out/$NN.txt"
