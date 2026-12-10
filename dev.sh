#!/usr/bin/env bash
# Sobe tudo para desenvolvimento: banco (Docker), migrações, API (porta 3350) e site (porta 5190).
# Uso: ./dev.sh   (Ctrl+C derruba a API e o site juntos)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
NODE_BIN=/home/vieiralucas/.nvm/versions/node/v24.22.1/bin
if [[ -d "$NODE_BIN" ]]; then export PATH="$NODE_BIN:$PATH"; fi

if [[ ! -f "$ROOT/backend/.env" ]]; then
  echo "Falta backend/.env: copie backend/.env.example e preencha (veja o README)." >&2
  exit 1
fi

cd "$ROOT"
docker compose up -d --wait db

cd "$ROOT/backend"
[[ -d node_modules ]] || npm install
npx prisma migrate deploy

cd "$ROOT/frontend"
[[ -d node_modules ]] || npm install

pids=()
stop() {
  trap - INT TERM EXIT
  for pid in "${pids[@]}"; do kill "$pid" 2>/dev/null || true; done
  wait 2>/dev/null || true
}
trap stop INT TERM EXIT

(cd "$ROOT/backend" && npm run start:dev) &
pids+=($!)
(cd "$ROOT/frontend" && npm run dev) &
pids+=($!)

echo
echo "Trilha no ar: site em http://localhost:5190 · API em http://localhost:3350"
wait
