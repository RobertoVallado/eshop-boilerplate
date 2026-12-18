#!/usr/bin/env bash
# Builds the static mock storefront and publishes it to a GitHub repo's gh-pages branch.
# Only the built files are pushed (no source code), so the target repo can be public while this one stays private.
#
# Usage: scripts/deploy-demo.sh <owner>/<repo>
#   e.g. scripts/deploy-demo.sh RobertoVallado/lingerie-shop-demo  → https://robertovallado.github.io/lingerie-shop-demo/
# Needs: gh CLI logged in.
set -euo pipefail

REPO="${1:?usage: scripts/deploy-demo.sh <owner>/<repo>}"
NAME="${REPO#*/}"
OWNER="${REPO%%/*}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# A <owner>.github.io repo is served at the domain root; any other repo under /<repo>
if [[ "$NAME" == *.github.io ]]; then BASE=""; else BASE="/$NAME"; fi

echo "Building static demo (base path '${BASE:-/}')..."
cd "$ROOT/apps/storefront"
[ -d node_modules/next ] || npm install --no-audit --no-fund
STATIC_EXPORT=1 PAGES_BASE_PATH="$BASE" CATALOG_SOURCE=mock npx next build
touch out/.nojekyll # let GitHub Pages serve the _next/ folder

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
cp -r out/. "$TMP"
cd "$TMP"
git init -q -b gh-pages
git add -A
git commit -q -m "Demo build $(date -u +%Y-%m-%dT%H:%MZ)"
# Use the gh CLI login for this push only (no global git config change)
git -c credential.helper= -c credential.helper='!gh auth git-credential' push -q -f "https://github.com/$REPO.git" gh-pages

# Serve Pages from the gh-pages branch: update the site if it exists, otherwise create it
gh api -X PUT "repos/$REPO/pages" -f build_type=legacy -f "source[branch]=gh-pages" -f "source[path]=/" >/dev/null 2>&1 \
  || gh api -X POST "repos/$REPO/pages" -f "source[branch]=gh-pages" -f "source[path]=/" >/dev/null

OWNER_LC="$(echo "$OWNER" | tr '[:upper:]' '[:lower:]')"
echo "Published. It can take a minute to appear at: https://$OWNER_LC.github.io$BASE/"
