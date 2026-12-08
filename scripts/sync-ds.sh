#!/usr/bin/env bash
# Refresh the vendored design system (@arctrips/ui) from the ArcTrips brand repo, as ArcTrips Stays does.
# Uses ../brand when it is checked out next to this repo, otherwise clones it into a temp folder.
set -euo pipefail
cd "$(dirname "$0")/.."
BRAND="${BRAND_DIR:-../brand}"
if [ ! -d "$BRAND/packages" ]; then
  BRAND="$(mktemp -d)/arctrips-brand"
  git clone --depth 1 git@github.com:aditya-singh-parmar/arctrips-brand.git "$BRAND"
fi
rsync -a --delete "$BRAND/packages/ui/" vendor/arctrips-ui/
mkdir -p public/logo && cp vendor/arctrips-ui/src/assets/logo/*.svg public/logo/
{ echo "<!-- Copied from brand/DESIGN.md at @arctrips/ui $(node -p "require('./vendor/arctrips-ui/package.json').version") ($(date +%F)). Do not edit here: change brand/, then run npm run ds:sync. -->"; echo; cat "$BRAND/DESIGN.md"; } > DESIGN.md
npm install --no-audit --no-fund
echo "Synced @arctrips/ui $(node -p "require('./vendor/arctrips-ui/package.json').version")."
