# infra/katago

KataGo 분석 엔진 설정. 백엔드(`apps/api`)가 서버 시작 시 이 폴더의 파일로 엔진을 띄운다.

| 파일 | 저장소 포함 | 설명 |
|---|---|---|
| `analysis.cfg` | O | 분석 엔진 설정 |
| `katago` | X (링크) | KataGo 실행 파일 |
| `model.bin.gz` | X (링크) | 신경망 모델 (수백 MB) |

준비 (macOS): `brew install katago` 후 저장소 루트에서 `bun run katago:setup`

다른 위치를 쓰려면 `apps/api/.env`에 `KATAGO_PATH`, `KATAGO_MODEL`, `KATAGO_CONFIG`를 지정한다 (절대 경로 또는 `apps/api` 기준 상대 경로).
