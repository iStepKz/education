#!/usr/bin/env bash
# Requires: GH_TOKEN with repo scope for iStepKz
set -euo pipefail
REPO="GaukharBekenova/buh"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ -z "${GH_TOKEN:-}" ]]; then
  echo "Set GH_TOKEN (PAT with repo scope) and re-run." >&2
  exit 1
fi

export GH_TOKEN
if ! gh api "repos/${REPO}" >/dev/null 2>&1; then
  gh repo create "$REPO" --public --description 'Сайт бухгалтера / налогового консультанта — Бекенова Гаухар Забкеновна' --source=. --remote=origin --push
else
  git remote remove origin 2>/dev/null || true
  git remote add origin "https://x-access-token:${GH_TOKEN}@github.com/${REPO}.git"
  git push -u origin main
fi

gh api -X POST "repos/${REPO}/pages" \
  -H "Accept: application/vnd.github+json" \
  -f "build_type=legacy" \
  -f "source[branch]=main" \
  -f "source[path]=/" 2>/dev/null \
  || echo "Enable Pages manually: Settings → Pages → Deploy from branch main / (root)"

echo "Target URL: https://gaukharbekenova.github.io/buh/"
