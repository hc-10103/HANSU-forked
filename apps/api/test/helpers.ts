import type { AppDeps } from '../src/app'
import type { EngineAnalysis, EngineQuery, EngineQueryOptions } from '../src/katago/types'

/** 가짜 엔진: 받은 요청을 기록하고, 정해 둔 결과를 돌려준다 */
export function fakeEngine(result: Partial<EngineAnalysis> = {}, running = true) {
  const calls: { query: EngineQuery; options: EngineQueryOptions }[] = []
  const engine: AppDeps['engine'] = {
    isRunning: () => running,
    analyze: async (query, options = {}) => {
      calls.push({ query, options })
      return { currentPlayer: 'B', blackWinRate: 0.5, blackLead: 0, visits: 1, candidates: [], ...result }
    },
  }
  return { engine, calls }
}

export function post(path: string, body: unknown): Request {
  return new Request(`http://localhost${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

export const candidate = (move: string, blackLead: number, visits = 10, order = 0) => ({
  move, blackLead, visits, order, blackWinRate: 0.5, pv: [move],
})
