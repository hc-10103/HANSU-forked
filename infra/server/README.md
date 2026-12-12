# infra/server

백엔드(API + KataGo)를 Ubuntu 24.04 클라우드 서버(Azure VM 등, x64·ARM 모두)에 올리는 스크립트. 프론트(Vercel)는 `apps/web/vercel.json`의 rewrite로 `/api/*`를 이 서버에 넘긴다.

| 파일 | 하는 일 |
|---|---|
| `setup.sh` | 처음 한 번: 패키지, 방화벽(80·443), Bun, KataGo 빌드(CPU), 모델, 저장소, systemd 서비스, Caddy(HTTPS) |
| `update.sh` | main 최신으로 받고 API 다시 시작 |

## 처음 설치
```sh
scp -i ~/.ssh/hansu_oracle infra/server/setup.sh <사용자>@<서버IP>:~
ssh -i ~/.ssh/hansu_oracle <사용자>@<서버IP> 'sudo bash setup.sh <서버IP>.sslip.io'
```
클라우드 방화벽(Azure: 네트워크 보안 그룹)에서 TCP 80, 443 인바운드를 먼저 열어야 한다.

## 업데이트
```sh
ssh -i ~/.ssh/hansu_oracle <사용자>@<서버IP> 'bash /opt/hansu/infra/server/update.sh'
```

## 상태 보기
```sh
ssh -i ~/.ssh/hansu_oracle <사용자>@<서버IP> 'systemctl status hansu-api; journalctl -u hansu-api -n 50'
```

모델은 기본으로 CPU에 맞는 b10을 쓴다. 바꾸려면 `MODEL_URL=<katagotraining.org 모델 주소> sudo -E bash setup.sh ...`.

2코어 서버에 맞춰 탐색량을 줄여 둔다: 힌트·형세 판단 `ANALYZE_VISITS=100`(기본 200), 집 세기 `COUNT_VISITS=250`(기본 500). 바꾸려면 setup.sh 실행 때 같은 이름의 환경 변수를 넘기거나 `/etc/systemd/system/hansu-api.service`를 고친 뒤 `sudo systemctl daemon-reload && sudo systemctl restart hansu-api`.
