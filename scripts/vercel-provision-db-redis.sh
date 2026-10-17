#!/usr/bin/env bash
# Provision Neon (Postgres) + Upstash Redis on the Vercel team that owns m-o-fort-mes.
# Prerequisite: accept marketplace terms (CLI prints URLs on first run).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

VERCEL_SCOPE="${VERCEL_SCOPE:-my-team-cd44190f}"
SCOPE_FLAG=(-S "$VERCEL_SCOPE")

if ! vercel whoami "${SCOPE_FLAG[@]}" >/dev/null 2>&1; then
  echo "Run: vercel login"
  exit 1
fi

if [[ ! -f .vercel/repo.json ]]; then
  echo "Run: vercel link --yes"
  exit 1
fi

echo "==> Neon (Postgres, region gru1, free plan)"
vercel integration add neon "${SCOPE_FLAG[@]}" \
  -m region=gru1 \
  -m auth=false \
  -p free_v3 \
  -n m-o-fort-mes-neon

echo "==> Upstash for Redis (region gru1, free plan)"
vercel integration add upstash/upstash-kv "${SCOPE_FLAG[@]}" \
  -m primaryRegion=gru1 \
  -p free \
  -n m-o-fort-mes-redis

echo "==> Pull env into .env.development.local"
vercel env pull .env.development.local "${SCOPE_FLAG[@]}" --yes

echo ""
echo "Done. Copy DATABASE_URL (and REDIS_URL or Upstash vars) into .env, then:"
echo "  npm run db:migrate"
echo "  npm run db:migrate:drizzle"
