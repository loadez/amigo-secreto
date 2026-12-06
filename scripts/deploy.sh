#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$(pwd)"

if [[ -z "${REPO:-}" ]]; then
  echo "Defina o repositório: REPO=usuario/repo ./scripts/deploy.sh" >&2
  exit 1
fi
if ! command -v gh >/dev/null; then
  echo "GitHub CLI (gh) é necessário para publicar." >&2
  exit 1
fi

OWNER="${REPO%%/*}"
NAME="${REPO#*/}"
REMOTE="https://github.com/${REPO}.git"

npm test
npm run build

if ! gh repo view "$REPO" >/dev/null 2>&1; then
  gh repo create "$REPO" --public --description "Amigo secreto de Natal com cartões surpresa no WhatsApp."
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# One clean commit for the source: no previous versions with any personal data.
mkdir -p "$TMP/source"
rsync -a \
  --exclude node_modules \
  --exclude dist \
  --exclude shots \
  --exclude .git \
  --exclude '.npm-*' \
  "$ROOT/" "$TMP/source/"
(
  cd "$TMP/source"
  git init -q -b main
  git config user.name "Amigo Secreto"
  git config user.email "amigo-secreto@users.noreply.github.com"
  git add -A
  git commit -qm "Amigo secreto: site do sorteio"
  git remote add origin "$REMOTE"
  git push -f -q origin main
)

# One clean commit for the built site.
mkdir -p "$TMP/pages"
cp -a "$ROOT/dist/." "$TMP/pages/"
(
  cd "$TMP/pages"
  git init -q -b gh-pages
  git config user.name "Amigo Secreto"
  git config user.email "amigo-secreto@users.noreply.github.com"
  git add -A
  git commit -qm "Publicar site"
  git remote add origin "$REMOTE"
  git push -f -q origin gh-pages
)

if ! gh api "repos/${REPO}/pages" >/dev/null 2>&1; then
  gh api -X POST "repos/${REPO}/pages" -f "source[branch]=gh-pages" -f "source[path]=/" >/dev/null
fi

URL="https://${OWNER}.github.io/${NAME}/"
echo "Publicado. O GitHub Pages costuma levar de 30s a 2min."
echo "$URL"
