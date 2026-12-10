#!/usr/bin/env bash
# Sobe tudo para desenvolvimento: banco (Docker), migrações, API (porta 3350) e site (porta 5190).
# Uso: ./dev.sh   (Ctrl+C derruba a API e o site juntos)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
NODE_BIN=/home/vieiralucas/.nvm/versions/node/v24.22.1/bin
if [[ -d "$NODE_BIN" ]]; then export PATH="$NODE_BIN:$PATH"; fi

# Primeira vez: cria o backend/.env a partir do modelo, com uma ENCRYPTION_KEY nova (sem login, como mentor).
if [[ ! -f "$ROOT/backend/.env" ]]; then
  node -e '
    const fs = require("fs"), crypto = require("crypto");
    const [from, to] = process.argv.slice(1);
    const key = crypto.randomBytes(32).toString("base64");
    fs.writeFileSync(to, fs.readFileSync(from, "utf8").replace(/^ENCRYPTION_KEY=.*$/m, "ENCRYPTION_KEY=" + key), { mode: 0o600 });
  ' "$ROOT/backend/.env.example" "$ROOT/backend/.env"
  echo "Criado backend/.env (sem login: entra como dev@exemplo.com, mentor)."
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
