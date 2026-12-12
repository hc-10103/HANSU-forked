# HANSU

바둑 입문자를 위한 웹 바둑 연습 앱입니다.
오픈소스 바둑 게임 [ItsMyGo](https://github.com/mjklfxy/itsmygo)를 기반으로, KataGo 분석과 OGS 사활 문제, 입문자용 튜토리얼을 더했습니다.

- 배포 URL: https://hansu-two.vercel.app
- 원본 오픈소스: [mjklfxy/itsmygo](https://github.com/mjklfxy/itsmygo) (MIT) — 자세한 출처는 [NOTICE.md](NOTICE.md)

## 기능

| 기능 | 내용 |
|---|---|
| 바둑 배우기 | 돌 놓기 · 숨구멍 · 따내기 · 둘 수 없는 자리 · 집 · 승패와 덤을 6단계로 직접 두며 배움 |
| AI 대국 | KataGo 상대, 입문 · 초급 · 중급 · 고급 4단계, 9 · 13 · 19줄 |
| 친구 대국 | 한 화면에서 둘이 번갈아 두기 |
| 힌트 | KataGo가 추천한 좋은 수만 판에 표시 (여러 곳이면 모두, 꼭 둬야 할 자리면 한 곳) |
| 형세 판단 | 지금 누가 몇 집 앞서는지, 승률 |
| 집 세기 | KataGo가 죽은 돌까지 판정해 계가 (서버에 닿지 않으면 간이 계산) |
| 복기 | 수마다 좋은 수 · 아쉬운 수 · 실수 평가, 더 좋은 자리 표시, 다음 실수로 바로 이동, 놓아보기 |
| 사활 문제 | OGS 입문 사활 20문제, 정답 · 오답 판정과 힌트 |
| 지난 대국 | 승패 · 상대 · 내 돌 색 중심 목록, 다시 열어 복기 |

## 구조

```
apps/web         프론트엔드 (React + Vite, ItsMyGo frontend 기반)
apps/api         백엔드 API 서버 (Bun, KataGo 분석 엔진 연결)
packages/shared  프론트·백엔드 공용 타입과 로직 (바둑 규칙, 힌트, 복기 판정, 튜토리얼)
infra/katago     KataGo 분석 엔진 설정
infra/server     API 서버 설치 · 업데이트 스크립트
```

## 배포 구성

```
브라우저 → Vercel (apps/web 정적 파일)
             └ /api/* → Azure VM (Caddy HTTPS → Bun API → KataGo)
```

- 프론트엔드: Vercel, Root Directory `apps/web`. `apps/web/vercel.json`이 `/api/*` 요청을 API 서버로 넘깁니다.
- API 서버: Azure VM (Ubuntu 24.04, 2코어), KataGo CPU 빌드와 b10 모델. 설치와 업데이트는 [infra/server/README.md](infra/server/README.md).

## 로컬 실행

[Bun](https://bun.sh)과 [KataGo](https://github.com/lightvector/KataGo)가 필요합니다.

```bash
bun install
brew install katago      # macOS
bun run katago:setup     # infra/katago에 KataGo와 모델 연결
bun run dev:api          # API 서버 http://localhost:3001
bun run dev:web          # 프론트엔드 http://localhost:5173 (/api는 3001로 프록시)
```

```bash
bun run build:web        # 프론트엔드 빌드
bun run typecheck
bun run test
```

## API

| 요청 | 하는 일 |
|---|---|
| `GET /api/health` | 서버와 KataGo 엔진 상태 |
| `POST /api/move` | AI 착수 (난이도 1~4) |
| `POST /api/analyze` | 형세와 추천 수 (힌트 · 형세 판단) |
| `POST /api/count` | KataGo 계가 (죽은 돌 판정 포함) |
| `POST /api/review` | 대국 전체를 수마다 분석해 NDJSON으로 스트리밍 |
| `GET /api/puzzles`, `GET /api/puzzles/:id` | OGS 사활 문제 목록과 문제 |

요청 · 응답 타입은 `packages/shared/src/api`에 있습니다.
