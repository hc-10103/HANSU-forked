import { describe, expect, test } from 'bun:test'
import type { CountResponse } from '@hansu/shared'
import { handleRequest } from '../src/app'
import { fakeEngine, post } from './helpers'

// 5x5는 판 크기 검증에 걸리므로 9x9에서 첫 줄만 사용
const moves = [
  { x: 0, y: 0, player: 1 }, // 흑 A9 — 살아 있음
  { x: 1, y: 0, player: -1 }, // 백 B9 — 죽은 돌
]

function ownership(): number[] {
  const own = Array(81).fill(0)
  own[0] = 0.9 // 흑 돌, 흑 땅
  own[1] = 0.9 // 백 돌인데 흑 땅 → 죽음, 흑 집
  own[2] = 0.9 // 흑 집
  own[80] = -0.9 // 백 집
  return own
}

describe('POST /api/count', () => {
  test('수순으로 판을 만들고 KataGo 소유권으로 계가한다', async () => {
    const { engine, calls } = fakeEngine({ currentPlayer: 'B', ownership: ownership() })
    const res = await handleRequest(post('/api/count', { boardSize: 9, moves }), { engine })
    expect(res.status).toBe(200)
    const body = (await res.json()) as CountResponse
    expect(body.blackScore).toBe(3) // 산 돌 1 + 집 2
    expect(body.whiteScore).toBe(7.5) // 집 1 + 덤 6.5
    expect(body.winner).toBe(-1)
    expect(body.result).toBe('W+4.5')
    expect(body.deadStones).toEqual([{ x: 1, y: 0, color: -1 }])
    expect(body.territory[0]!.slice(0, 3)).toEqual([0, 1, 1])
    expect(body.territory[8]![8]).toBe(-1)
    expect(calls[0]!.query).toMatchObject({ komi: 6.5, includeOwnership: true, maxVisits: 500 })
  })

  test('서버 설정 탐색량이 있으면 그 값을 쓴다', async () => {
    const { engine, calls } = fakeEngine({ currentPlayer: 'B', ownership: ownership() })
    await handleRequest(post('/api/count', { boardSize: 9, moves }), { engine, visits: { count: 250 } })
    expect(calls[0]!.query.maxVisits).toBe(250)
  })

  test('둘 수 없는 수가 있으면 400', async () => {
    const { engine, calls } = fakeEngine()
    const res = await handleRequest(post('/api/count', { boardSize: 9, moves: [moves[0], { x: 0, y: 0, player: -1 }] }), { engine })
    expect(res.status).toBe(400)
    expect(((await res.json()) as { error: string }).error).toContain('moves[1]')
    expect(calls).toHaveLength(0)
  })

  test('소유권이 없으면 500', async () => {
    const { engine } = fakeEngine({})
    const res = await handleRequest(post('/api/count', { boardSize: 9, moves }), { engine })
    expect(res.status).toBe(500)
  })

  test('엔진이 꺼져 있으면 503', async () => {
    const res = await handleRequest(post('/api/count', { boardSize: 9, moves }), fakeEngine({}, false))
    expect(res.status).toBe(503)
  })
})
