import { describe, expect, test } from 'bun:test'
import { chooseMove } from '../src/katago/strength'
import type { EngineAnalysis } from '../src/katago/types'
import { candidate } from './helpers'

const analysis = (over: Partial<EngineAnalysis>): EngineAnalysis => ({
  currentPlayer: 'B', blackWinRate: 0.5, blackLead: 0, visits: 100, candidates: [], ...over,
})

describe('chooseMove', () => {
  test('후보가 없으면 패스', () => {
    expect(chooseMove(analysis({}), 4, 9)).toBe('pass')
  })

  test('최선이 패스면 패스', () => {
    expect(chooseMove(analysis({ candidates: [candidate('pass', 0)] }), 1, 9, () => 0.99)).toBe('pass')
  })

  test('resign은 패스로 바꾼다', () => {
    expect(chooseMove(analysis({ candidates: [candidate('resign', 0)] }), 4, 9)).toBe('pass')
  })

  test('4단계(흑): 1.5집 넘게 손해인 후보는 고르지 않는다', () => {
    const a = analysis({ currentPlayer: 'B', candidates: [candidate('E5', 5), candidate('C3', 4), candidate('A1', 1)] })
    for (const r of [0, 0.5, 0.99]) expect(['E5', 'C3']).toContain(chooseMove(a, 4, 9, () => r))
    expect(chooseMove(a, 4, 9, () => 0.99)).toBe('C3')
  })

  test('4단계(백): 흑 기준 집 차이를 백 입장으로 뒤집어 판단', () => {
    // 백에게는 blackLead가 낮을수록 좋다. E5(-5)가 최선, C3(-4)는 1집 손해, A1(0)은 5집 손해
    const a = analysis({ currentPlayer: 'W', candidates: [candidate('E5', -5), candidate('C3', -4), candidate('A1', 0)] })
    expect(chooseMove(a, 4, 9, () => 0.99)).toBe('C3')
  })

  test('1~3단계: 무작위 값이 최선 확률보다 작으면 최선의 수', () => {
    const a = analysis({ candidates: [candidate('E5', 0)], policy: new Array(82).fill(0.01) })
    expect(chooseMove(a, 1, 9, () => 0.1)).toBe('E5')
  })

  test('1~3단계: 그 외에는 정책 후보에서 고르고, 둘 수 없는 점(-1)과 패스는 제외', () => {
    const policy = new Array(82).fill(-1)
    policy[0] = 0.5 // A9
    policy[81] = 0.9 // 패스
    const a = analysis({ candidates: [candidate('E5', 0)], policy })
    expect(chooseMove(a, 2, 9, () => 0.9)).toBe('A9')
  })

  test('정책 길이가 맞지 않으면 최선의 수', () => {
    const a = analysis({ candidates: [candidate('E5', 0)], policy: [0.5] })
    expect(chooseMove(a, 3, 9, () => 0.99)).toBe('E5')
  })
})
