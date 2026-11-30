#!/bin/sh
# KataGo 바이너리와 신경망 모델을 infra/katago/에 연결한다 (설정 파일 *.cfg는 저장소에 포함).
# 사용: bun run katago:setup   (저장소 루트에서)
set -eu
DIR="$(cd "$(dirname "$0")" && pwd)"

if [ ! -e "$DIR/katago" ]; then
  BIN="$(command -v katago || true)"
  if [ -z "$BIN" ]; then
    echo "katago 명령을 찾을 수 없습니다. macOS: brew install katago / 그 외: https://github.com/lightvector/KataGo/releases" >&2
    exit 1
  fi
  ln -s "$BIN" "$DIR/katago"
  echo "연결: katago -> $BIN"
fi

if [ ! -e "$DIR/model.bin.gz" ]; then
  # Homebrew 설치본에 들어 있는 모델을 우선 사용
  # 최신 계열(kata1)을 우선 사용. 오래된 g170 모델은 더 느리고 약하다
  SHARE="$(brew --prefix 2>/dev/null || echo /nonexistent)/opt/katago/share/katago"
  MODEL="$(ls "$SHARE"/kata1-*.bin.gz 2>/dev/null | head -n 1 || true)"
  [ -n "$MODEL" ] || MODEL="$(ls "$SHARE"/*.bin.gz 2>/dev/null | head -n 1 || true)"
  if [ -n "$MODEL" ]; then
    ln -s "$MODEL" "$DIR/model.bin.gz"
    echo "연결: model.bin.gz -> $MODEL"
  else
    echo "모델 파일이 없습니다. https://katagotraining.org/networks/ 에서 받아 $DIR/model.bin.gz 로 저장하세요." >&2
    exit 1
  fi
fi

echo "KataGo 준비 완료: $DIR"
