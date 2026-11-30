# HANSU

바둑 입문자를 위한 웹 바둑 연습 앱입니다.
오픈소스 바둑 게임 [ItsMyGo](https://github.com/mjklfxy/itsmygo)를 기반으로, 단계형 힌트와 KataGo 분석, OGS 사활 문제 기능을 더하고 있습니다.

- 원본 오픈소스: [mjklfxy/itsmygo](https://github.com/mjklfxy/itsmygo) (MIT) — 자세한 출처는 [NOTICE.md](NOTICE.md)
- 배포 URL: (Vercel 연결 후 추가)

## 구조

```
apps/web         프론트엔드 (React + Vite, ItsMyGo frontend 기반)
apps/api         백엔드 API 서버 (Bun)
packages/shared  프론트·백엔드 공용 타입과 로직
```

## 실행 방법

[Bun](https://bun.sh) 이 필요합니다.

```bash
bun install
bun run dev:web    # 프론트엔드 http://localhost:5173
bun run dev:api    # API 서버 http://localhost:3001
```

```bash
bun run build:web  # 프론트엔드 빌드
bun run typecheck
bun run test
```

## 주요 변경 사항

- Bun 모노레포 구성, API 서버 health 체크
- 프론트·백엔드 공용 로직 (좌표 변환, 덤, AI 난이도)
- ItsMyGo 프론트엔드를 `apps/web` 으로 옮김
