#!/bin/bash
set -euo pipefail
BRANCH="${BRANCH:-main}"
cd /opt/hansu
git fetch origin "$BRANCH"
git checkout -B "$BRANCH" "origin/$BRANCH"
/opt/bun/bin/bun install --frozen-lockfile
sudo systemctl restart hansu-api
sleep 5
curl -s http://127.0.0.1:3001/api/health; echo
