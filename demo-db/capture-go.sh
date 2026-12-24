#!/usr/bin/env bash
# Usage: bash demo-db/capture-go.sh
# Builds database demo_05go from schema.sql, runs the Go demo in demo-db/go and writes demo-db/out/05-go.txt.
# Needs the container from compose.yml (capture.sh starts it; this script starts it too).
set -euo pipefail
cd "$(dirname "$0")/.."
DIR=demo-db
docker compose -f "$DIR/compose.yml" up -d --wait >/dev/null 2>&1
psql_on() {
  local db="$1"; shift
  docker compose -f "$DIR/compose.yml" exec -T db psql -X -q -v ON_ERROR_STOP=1 -U postgres -d "$db" "$@"
}
psql_on demo -c "DROP DATABASE IF EXISTS demo_05go WITH (FORCE);" 2>&1 | grep -v "does not exist, skipping" >&2 || true
psql_on demo -c "CREATE DATABASE demo_05go;" >/dev/null
psql_on demo_05go < "$DIR/schema.sql" >/dev/null
mkdir -p "$DIR/out"
(cd "$DIR/go" && go mod tidy >/dev/null 2>&1 && go run .) > "$DIR/out/05-go.txt"
cat "$DIR/out/05-go.txt"
