#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
if ! command -v node >/dev/null 2>&1; then
  export PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH"
fi
if ! command -v node >/dev/null 2>&1 || [ ! -f node_modules/next/dist/bin/next ]; then
  echo 'Node.js 22.13+ ve bağımlılıkları kurmak için README.md dosyasına bak.' >&2
  exit 1
fi
case "${1:-dev}" in
  dev) exec node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3000 ;;
  build) exec node node_modules/next/dist/bin/next build --webpack ;;
  start) exec node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3100 ;;
  *) echo './auditquest.sh [dev|build|start]' >&2; exit 2 ;;
esac
