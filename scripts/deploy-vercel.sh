#!/usr/bin/env bash
# builds flowtify from source with the vercel cli and deploys it to the vercel production site.
set -euo pipefail

for name in VERCEL_TOKEN VERCEL_ORG_ID VERCEL_PROJECT_ID; do
  if [ -z "${!name:-}" ]; then
    echo "$name is required" >&2
    exit 1
  fi
done

cd "$(dirname "$0")/.."
vercel=(npx --yes vercel@68.9.0)

"${vercel[@]}" pull --yes --environment=production --token "$VERCEL_TOKEN"
"${vercel[@]}" build --prod --yes --token "$VERCEL_TOKEN"
"${vercel[@]}" deploy --prebuilt --prod --token "$VERCEL_TOKEN"
