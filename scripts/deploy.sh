#!/usr/bin/env bash
# build the site and push dist/ to the prod branch
set -euo pipefail

BRANCH="${DEPLOY_BRANCH:-prod}"
REMOTE="${DEPLOY_REMOTE:-origin}"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

REMOTE_URL="$(git remote get-url "$REMOTE")"
SOURCE_REF="$(git rev-parse --short HEAD 2>/dev/null || echo 'uncommitted')"

if [ -n "$(git status --porcelain)" ]; then
  echo "Warning: uncommitted changes will be included in this deploy." >&2
fi

npm run build
touch dist/.nojekyll

cd dist
rm -rf .git
git init -q
git checkout -q -b "$BRANCH"
git add -A
git -c user.name="$(git -C "$ROOT" config user.name || echo deploy)" \
    -c user.email="$(git -C "$ROOT" config user.email || echo deploy@localhost)" \
    commit -q -m "Deploy from $SOURCE_REF"
git push -q -f "$REMOTE_URL" "$BRANCH:$BRANCH"
rm -rf .git

echo "Deployed $SOURCE_REF to $REMOTE/$BRANCH"
