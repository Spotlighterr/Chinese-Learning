#!/usr/bin/env bash
# Dumps the accounts database and proves the dump restores into a scratch database.
# Usage (on the server): deploy/backup-postgres.sh /path/to/backup-dir
set -euo pipefail

backup_dir=${1:?usage: backup-postgres.sh <backup-dir>}
compose=(docker compose -f "$(dirname "$0")/docker-compose.accounts.yml" exec -T postgres)
mkdir -p "$backup_dir"
umask 077
dump="$backup_dir/decoder-$(date -u +%Y%m%dT%H%M%SZ).dump"

"${compose[@]}" pg_dump -U decoder -Fc decoder > "$dump"
"${compose[@]}" dropdb -U decoder --if-exists restore_check
"${compose[@]}" createdb -U decoder restore_check
"${compose[@]}" pg_restore -U decoder -d restore_check --exit-on-error < "$dump"
"${compose[@]}" psql -U decoder -d restore_check -Atc 'SELECT count(*) FROM users'
"${compose[@]}" dropdb -U decoder restore_check
echo "Verified backup: $dump"
