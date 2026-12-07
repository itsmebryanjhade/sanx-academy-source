#!/usr/bin/env bash
# SanX: AGPL-3.0 section 13. Publishes the code that runs academy.sanx.dev to the public source repository,
# as one snapshot commit per release (no history: older commits hold the graded tests' answers).
# Leaves out the answers (docs/sanx/) and internal planning notes. Run before each deploy:
#   bash scripts/sanx/publish_source.sh
set -euo pipefail
PUBLIC=${SANX_PUBLIC_REPO:-https://github.com/itsmebryanjhade/sanx-academy-source.git}
# .github/workflows: LearnHouse CI, not needed to build or run; it would start failing jobs there
EXCLUDE=(docs/sanx CLAUDE.md CURRICULUM.md PRODUCT.md REDESIGN_PLAN.md .impeccable .github/workflows)
cd "$(git rev-parse --show-toplevel)"
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Commit your changes first: the public copy must match what runs."; exit 1; }
rev=$(git rev-parse --short HEAD)
# commit as the academy repo's author (its identity may be set only in that repo)
export GIT_AUTHOR_NAME="$(git config user.name)" GIT_AUTHOR_EMAIL="$(git config user.email)"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
git clone -q --depth 1 "$PUBLIC" "$tmp/pub"
find "$tmp/pub" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
git archive HEAD | tar -x -C "$tmp/pub"
for p in "${EXCLUDE[@]}"; do rm -rf "${tmp:?}/pub/$p"; done
# self-check: no test answers or settings files in the public copy
if find "$tmp/pub" -path "$tmp/pub/.git" -prune -o \( -ipath '*/quizzes/*' -o -name '.env' -o -name '.env.local' \) -print | grep -q .; then
  echo "Refusing to publish: answers or settings files found"; exit 1
fi
cd "$tmp/pub"
git add -A
if git diff --cached --quiet; then echo "Public source already up to date ($rev)"; exit 0; fi
git commit -q -m "SanX Academy source at $rev"
git push -q origin HEAD:main
echo "Published $rev to $PUBLIC"
