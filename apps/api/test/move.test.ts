import { describe, expect, test } from 'bun:test'
import { handleRequest } from '../src/app'
import { candidate, fakeEngine, post } from './helpers'

const valid = { boardSize: 9, moves: [{ x: 4, y: 4, player: 1 }], level: 4 }

describe('POST /api/move', () => {
  test('AI 수를 판 좌표로 돌려준다', async () => {
    const { engine, calls } = fakeEngine({ currentPlayer: 'W', candidates: [candidate('C3', 0)] })
    const res = await handleRequest(post('/api/move', valid), { engine, random: () => 0 })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ move: { pass: false, x: 2, y: 6 } })

    // KataGo에는 GTP 좌표, 덤 6.5, 난이도 탐색량, 높은 우선순위로 보낸다
    expect(calls[0]!.query).toMatchObject({ boardSize: 9, komi: 6.5, moves: [['B', 'E5']], maxVisits: 200, includePolicy: false })
    expect(calls[0]!.options.priority).toBe(10)
  })

  test('패스도 전달하고, 패스 응답을 돌려준다', async () => {
    const { engine, calls } = fakeEngine({ candidates: [candidate('pass', 0)] })
    const body = { ...valid, moves: [{ x: 4, y: 4, player: 1 }, { x: 0, y: 0, player: -1, pass: true }], level: 1 }
    const res = await handleRequest(post('/api/move', body), { engine })
    expect(await res.json()).toEqual({ move: { pass: true } })
    expect(calls[0]!.query.moves).toEqual([['B', 'E5'], ['W', 'pass']])
    expect(calls[0]!.query).toMatchObject({ maxVisits: 16, includePolicy: true })
  })

  test.each([
    ['JSON이 아님', 'not json'],
    ['판 크기', { ...valid, boardSize: 10 }],
    ['moves가 배열이 아님', { ...valid, moves: 'E5' }],
    ['판 밖 좌표', { ...valid, moves: [{ x: 9, y: 0, player: 1 }] }],
    ['색', { ...valid, moves: [{ x: 0, y: 0, player: 2 }] }],
    ['난이도', { ...valid, level: 5 }],
    ['너무 긴 수순', { ...valid, moves: new Array(300).fill({ x: 0, y: 0, player: 1, pass: true }) }],
  ])('잘못된 요청은 400 (%s)', async (_, body) => {
    const { engine, calls } = fakeEngine()
    const res = await handleRequest(post('/api/move', body), { engine })
    expect(res.status).toBe(400)
    expect(((await res.json()) as { error: string }).error).toBeString()
    expect(calls).toHaveLength(0)
  })

  test('엔진이 꺼져 있으면 503', async () => {
    const res = await handleRequest(post('/api/move', valid), fakeEngine({}, false))
    expect(res.status).toBe(503)
  })

  test('엔진 오류는 500', async () => {
    const engine = { isRunning: () => true, analyze: async () => { throw new Error('boom') } }
    const res = await handleRequest(post('/api/move', valid), { engine })
    expect(res.status).toBe(500)
    expect(((await res.json()) as { error: string }).error).toContain('boom')
  })
})
