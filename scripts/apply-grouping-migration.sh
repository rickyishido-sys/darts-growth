#!/usr/bin/env bash
# Apply grouping-training Supabase migration.
# Requires one of:
#   SUPABASE_DB_URL=postgresql://...
#   SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF=kknyewaaqnqepcevpigi
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SQL_FILE="$ROOT/supabase/migrations/20260629_grouping_training_images.sql"
PROJECT_REF="${SUPABASE_PROJECT_REF:-kknyewaaqnqepcevpigi}"

if [ -n "${SUPABASE_DB_URL:-}" ]; then
  echo "Applying migration via psql..."
  psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f "$SQL_FILE"
  exit 0
fi

if [ -n "${SUPABASE_ACCESS_TOKEN:-}" ]; then
  echo "Applying migration via Supabase Management API..."
  jq -Rs '{query: .}' "$SQL_FILE" | curl -fsSL \
    -X POST "https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query" \
    -H "Authorization: Bearer ${SUPABASE_ACCESS_TOKEN}" \
    -H "Content-Type: application/json" \
    -d @-
  exit 0
fi

echo "No database credentials found."
echo "Run the SQL in supabase/migrations/20260629_grouping_training_images.sql"
echo "from the Supabase SQL editor for project ${PROJECT_REF}."
exit 1
