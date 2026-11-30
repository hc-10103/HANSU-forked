import type { HealthResponse } from '@hansu/shared'

/** 요청 처리에 필요한 것들. 테스트에서는 가짜로 바꿔 넣는다 */
export interface AppDeps {
  engine: { isRunning(): boolean }
}

// 요청 하나를 받아 응답을 돌려준다. 서버 실행(index.ts)과 분리해서 테스트하기 쉽게 둔다.
export function handleRequest(req: Request, deps: AppDeps): Response {
  const { pathname } = new URL(req.url)

  if (req.method === 'GET' && pathname === '/api/health') {
    const body: HealthResponse = { status: 'ok', engine: deps.engine.isRunning() }
    return Response.json(body)
  }

  return Response.json({ error: 'Not found' }, { status: 404 })
}
