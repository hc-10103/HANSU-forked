import type { HealthResponse } from '@hansu/shared'
import { error, json } from './http'
import type { KataGoEngine } from './katago/engine'
import { handleAnalyze } from './routes/analyze'
import { handleCount } from './routes/count'
import { handleMove } from './routes/move'

/** 요청 처리에 필요한 것들. 테스트에서는 가짜로 바꿔 넣는다 */
export interface AppDeps {
  engine: Pick<KataGoEngine, 'isRunning' | 'analyze'>
  /** AI 착수의 무작위 선택용. 테스트에서 고정값을 넣는다 */
  random?: () => number
}

// 요청 하나를 받아 응답을 돌려준다. 서버 실행(index.ts)과 분리해서 테스트하기 쉽게 둔다.
export async function handleRequest(req: Request, deps: AppDeps): Promise<Response> {
  const { pathname } = new URL(req.url)
  const route = `${req.method} ${pathname}`

  switch (route) {
    case 'GET /api/health': {
      const body: HealthResponse = { status: 'ok', engine: deps.engine.isRunning() }
      return json(body)
    }
    case 'POST /api/move':
      return handleMove(req, deps)
    case 'POST /api/analyze':
      return handleAnalyze(req, deps)
    case 'POST /api/count':
      return handleCount(req, deps)
  }

  return error('없는 경로입니다', 404)
}
