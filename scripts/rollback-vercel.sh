#!/usr/bin/env bash
# points vercel production at an earlier deployment
set -euo pipefail

for name in VERCEL_TOKEN VERCEL_ORG_ID VERCEL_PROJECT_ID; do
  if [ -z "${!name:-}" ]; then
    echo "$name is required" >&2
    exit 1
  fi
done

if [ -z "${DEPLOYMENT:-}" ]; then
  echo "Pass a deployment URL or id." >&2
  exit 1
fi

cd "$(dirname "$0")/.."
vercel=(npx --yes vercel@68.9.0)
"${vercel[@]}" rollback "$DEPLOYMENT" --yes --token "$VERCEL_TOKEN"
