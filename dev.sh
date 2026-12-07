#!/usr/bin/env bash
# SanX Academy: start everything with one command. Ctrl+C stops all.
export NVM_DIR="$HOME/.nvm"; [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
export PATH="$HOME/.local/bin:$PATH"
cd "$(dirname "$0")"
R="$PWD"

pkill -f "apps/api/.venv/bin/python" 2>/dev/null
[ -d apps/web/node_modules ] || (cd apps/web && bun install)
[ -d apps/collab/node_modules ] || (cd apps/collab && bun install)
[ -d apps/api/.venv ] || (cd apps/api && uv sync)

trap 'kill 0' INT TERM EXIT
(cd "$R/apps/api" && uv run python app.py 2>&1 | sed -u 's/^/[api]    /') &
(cd "$R/apps/collab" && set -a && . ./.env && set +a && ./node_modules/.bin/tsx watch src/index.ts 2>&1 | sed -u 's/^/[collab] /') &
(cd "$R/apps/web" && ./node_modules/.bin/next dev --turbopack 2>&1 | sed -u 's/^/[web]    /') &

echo ""
echo "  SanX Academy is starting..."
echo "  Open http://localhost:3000   (API on :1338)"
echo "  Press Ctrl+C to stop."
echo ""
wait
