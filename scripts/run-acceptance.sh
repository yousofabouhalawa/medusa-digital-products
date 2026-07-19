#!/usr/bin/env bash

set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
acceptance_root="$repo_root/acceptance"
server_pid=""
server_log="${TMPDIR:-/tmp}/medusa-digital-products-acceptance.log"

cleanup() {
  if [[ -n "$server_pid" ]]; then
    kill "$server_pid" 2>/dev/null || true
  fi
  docker compose -f "$acceptance_root/compose.yaml" down --volumes >/dev/null 2>&1 || true
}
trap cleanup EXIT

cd "$repo_root"
npm run release:check
mkdir -p "$acceptance_root/vendor"
rm -f "$acceptance_root"/vendor/*.tgz
tarball_name="$(npm pack --ignore-scripts --pack-destination "$acceptance_root/vendor")"

cp "$acceptance_root/.env.example" "$acceptance_root/.env"
if [[ "${ACCEPTANCE_SKIP_INSTALL:-false}" != "true" ]]; then
  npm ci --prefix "$acceptance_root"
  (
    cd "$acceptance_root"
    npm install --no-save --package-lock=false "./vendor/$tarball_name"
  )
fi

docker compose -f "$acceptance_root/compose.yaml" up -d --wait
npm run build --prefix "$acceptance_root"
npm run db:migrate --prefix "$acceptance_root"
npm run seed --prefix "$acceptance_root"

npm run dev --prefix "$acceptance_root" >"$server_log" 2>&1 &
server_pid=$!

ready="false"
for _ in $(seq 1 90); do
  if curl --fail --silent http://localhost:9100/health >/dev/null; then
    ready="true"
    break
  fi
  sleep 1
done
if [[ "$ready" != "true" ]]; then
  tail -n 200 "$server_log"
  exit 1
fi

if ! npm run test:e2e --prefix "$acceptance_root"; then
  tail -n 200 "$server_log"
  exit 1
fi
