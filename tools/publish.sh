#!/usr/bin/env bash
# Puts the latest merged version on the live app, or takes the live app back to an earlier one.
#
#   tools/publish.sh                 build from this repository's main and put it live
#   tools/publish.sh --back [commit] put an earlier published version back (default: the one before the current one)
#
# The live app is the public repository (PUBLIC_REPO), which holds only what tools/publish.js makes. It's never forced:
# every publish is an ordinary new commit there, so each earlier version stays available. --back is the quick way out; undo
# the change here too, or the next publish brings it straight back.
set -euo pipefail
PUBLIC_REPO="${PUBLIC_REPO:-https://github.com/kevinpatrickfield-hub/referent-web}"
SRC="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'git -C "$SRC" worktree remove --force "$TMP/src" >/dev/null 2>&1 || true; rm -rf "$TMP"' EXIT

get_public() {
  rm -rf "$TMP/public"
  git clone -q "$PUBLIC_REPO" "$TMP/public"
  # never write over the working code: the public copy has no tools/ or src/
  if [ -e "$TMP/public/tools" ] || [ -e "$TMP/public/src" ]; then echo "publish: $PUBLIC_REPO holds the working code, not the public copy. Stopped." >&2; exit 1; fi
  git -C "$TMP/public" config user.name "${GIT_AUTHOR_NAME:-Claude}"
  git -C "$TMP/public" config user.email "${GIT_AUTHOR_EMAIL:-noreply@anthropic.com}"
}
version() { sed -n "s/.*const VERSION='\([^']*\)'.*/\1/p" "$1/home/index.html" | head -1; }

if [ "${1:-}" = "--back" ]; then
  get_public; cd "$TMP/public"
  to="$(git rev-parse --verify "${2:-HEAD~1}^{commit}")"
  git merge-base --is-ancestor "$to" HEAD || { echo "publish: $to was never published" >&2; exit 1; }
  git rm -rq . && git checkout -q "$to" -- .
  git diff --cached --quiet && { echo "already that version"; exit 0; }
  git commit -qm "back to $(version .)"
  git push -q origin HEAD:main
  echo "live again: $(version .)"; exit 0
fi

npm install --silent --no-save --prefix "$TMP/npm" terser@5.51.4 >/dev/null
for try in 1 2 3; do
  # always the newest main, so two publishes at once end on the same version
  git -C "$SRC" fetch -q origin main
  git -C "$SRC" worktree remove --force "$TMP/src" >/dev/null 2>&1 || true
  git -C "$SRC" worktree add -q --detach "$TMP/src" FETCH_HEAD
  get_public
  NODE_PATH="$TMP/npm/node_modules" node "$TMP/src/tools/publish.js" "$TMP/public"
  cd "$TMP/public"; git add -A
  if git diff --cached --quiet; then echo "nothing new to publish ($(version .))"; exit 0; fi
  git commit -qm "$(version .)"
  if git push -q origin HEAD:main; then echo "published $(version .)"; exit 0; fi
  echo "someone else published first; trying again" >&2; cd "$SRC"
done
echo "publish: couldn't push" >&2; exit 1
