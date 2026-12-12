#!/bin/bash
set -euo pipefail

DOMAIN="${1:?사용: sudo bash setup.sh <서버IP>.sslip.io}"
REPO_URL="${REPO_URL:-https://github.com/oss-team-project-22400315-22500819/HANSU.git}"
BRANCH="${BRANCH:-main}"
KATAGO_VERSION="${KATAGO_VERSION:-v1.18.2}"
MODEL_URL="${MODEL_URL:-https://media.katagotraining.org/uploaded/networks/models/kata1/kata1-b10c128-s1141046784-d204142634.txt.gz}"
APP_DIR=/opt/hansu
KATAGO_DIR=/opt/katago
BUN_DIR=/opt/bun
RUN_USER="${SUDO_USER:-ubuntu}"
CORES="$(nproc)"

echo "== 패키지 설치"
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y git curl unzip cmake g++ make libzip-dev zlib1g-dev libeigen3-dev caddy iptables-persistent

echo "== 방화벽 80, 443 열기"
for port in 80 443; do
  iptables -C INPUT -p tcp --dport "$port" -j ACCEPT 2>/dev/null || iptables -I INPUT 1 -p tcp --dport "$port" -j ACCEPT
done
netfilter-persistent save

echo "== Bun 설치"
if [ ! -x "$BUN_DIR/bin/bun" ]; then
  curl -fsSL https://bun.sh/install | BUN_INSTALL="$BUN_DIR" bash
fi

echo "== KataGo $KATAGO_VERSION 빌드 (CPU, Eigen)"
mkdir -p "$KATAGO_DIR"
if [ ! -x "$KATAGO_DIR/katago" ]; then
  rm -rf /tmp/katago-src
  git clone --depth 1 --branch "$KATAGO_VERSION" https://github.com/lightvector/KataGo.git /tmp/katago-src
  AVX2=0
  grep -q avx2 /proc/cpuinfo && AVX2=1
  cmake -S /tmp/katago-src/cpp -B /tmp/katago-src/build -DUSE_BACKEND=EIGEN -DUSE_AVX2=$AVX2 -DCMAKE_BUILD_TYPE=Release
  cmake --build /tmp/katago-src/build -j "$CORES"
  install -m 755 /tmp/katago-src/build/katago "$KATAGO_DIR/katago"
fi

echo "== 모델 받기"
MODEL_FILE="$KATAGO_DIR/$(basename "$MODEL_URL")"
[ -f "$MODEL_FILE" ] || curl -fL -o "$MODEL_FILE" "$MODEL_URL"
rm -f "$KATAGO_DIR/model.bin.gz" "$KATAGO_DIR/model.txt.gz"
MODEL_LINK="$KATAGO_DIR/model$( [[ "$MODEL_FILE" == *.bin.gz ]] && echo .bin.gz || echo .txt.gz )"
ln -s "$MODEL_FILE" "$MODEL_LINK"

echo "== 저장소 받기"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" fetch origin "$BRANCH"
  git -C "$APP_DIR" checkout -B "$BRANCH" "origin/$BRANCH"
elif [ -e "$APP_DIR" ]; then
  echo "$APP_DIR 가 git 저장소가 아닙니다. 지우고 다시 실행하세요." >&2
  exit 1
else
  git clone --branch "$BRANCH" "$REPO_URL" "$APP_DIR"
fi
chown -R "$RUN_USER:$RUN_USER" "$APP_DIR" "$KATAGO_DIR"
sudo -u "$RUN_USER" bash -c "cd $APP_DIR && $BUN_DIR/bin/bun install --frozen-lockfile"

echo "== KataGo 설정 (코어 $CORES개)"
sed -e "s/^numAnalysisThreads = .*/numAnalysisThreads = 1/" \
    -e "s/^numSearchThreadsPerAnalysisThread = .*/numSearchThreadsPerAnalysisThread = $CORES/" \
    -e "s/^nnMaxBatchSize = .*/nnMaxBatchSize = 16/" \
    -e "s|^logDir = .*|logDir = $KATAGO_DIR/logs|" \
    "$APP_DIR/infra/katago/analysis.cfg" > "$KATAGO_DIR/analysis.cfg"

echo "== API 서비스 등록"
cat > /etc/systemd/system/hansu-api.service <<UNIT
[Unit]
Description=HANSU API (KataGo)
After=network-online.target
Wants=network-online.target

[Service]
User=$RUN_USER
WorkingDirectory=$APP_DIR/apps/api
Environment=PORT=3001
Environment=ANALYZE_VISITS=${ANALYZE_VISITS:-100}
Environment=COUNT_VISITS=${COUNT_VISITS:-250}
Environment=KATAGO_PATH=$KATAGO_DIR/katago
Environment=KATAGO_MODEL=$MODEL_LINK
Environment=KATAGO_CONFIG=$KATAGO_DIR/analysis.cfg
ExecStart=$BUN_DIR/bin/bun src/index.ts
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now hansu-api
systemctl restart hansu-api

echo "== HTTPS (Caddy)"
cat > /etc/caddy/Caddyfile <<CADDY
$DOMAIN {
	reverse_proxy 127.0.0.1:3001 {
		flush_interval -1
	}
}
CADDY
systemctl reload caddy || systemctl restart caddy

echo "== 확인"
for i in $(seq 1 30); do
  if curl -fs http://127.0.0.1:3001/api/health | grep -q '"engine":true'; then break; fi
  sleep 2
done
curl -s http://127.0.0.1:3001/api/health; echo
echo "완료: https://$DOMAIN/api/health"
