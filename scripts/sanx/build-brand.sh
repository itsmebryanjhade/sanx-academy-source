#!/usr/bin/env bash
# Regenerate SanX brand assets (logos, favicon) into apps/web/public.
set -e
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"
export PATH="$HOME/.local/bin:$PATH"
D="$(cd "$(dirname "$0")" && pwd)"
WORK="$HOME/.cache/sanx-brand"; mkdir -p "$WORK"
uv run --no-project -q --with fonttools python -I "$D/make_svgs.py" "$WORK/svg"
cd "$D/../../apps/web" && node "$D/rasterize.mjs" "$WORK/svg" "$PWD/public"
