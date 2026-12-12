import { describe, expect, test } from 'bun:test'
import type { Candidate } from '../api/analyze'
import { describePosition, goodHintMoves } from './hint'

describe('좋은 수 힌트', () => {
  const at = (x: number, blackWinRate: number, blackLead: number, rank = 1) =>
    ({ pass: false as const, x, y: 0, rank, blackWinRate, blackLead })

  const xs = (list: Candidate[]) => list.map((c) => (c.pass ? -1 : c.x))

  test('후보가 없으면 빈 목록', () => {
    expect(goodHintMoves([], 1)).toEqual([])
  })

  test('흑 차례: 최선과 거의 같은 후보만 남긴다', () => {
    const list = [at(0, 0.6, 3), at(1, 0.56, 2), at(2, 0.54, 2.5), at(3, 0.59, 1)]
    expect(xs(goodHintMoves(list, 1))).toEqual([0, 1])
  })

  test('백 차례는 흑 기준 값을 뒤집어 비교한다', () => {
    const list = [at(0, 0.3, -4), at(1, 0.34, -3), at(2, 0.36, -3.5), at(3, 0.31, -2)]
    expect(xs(goodHintMoves(list, -1))).toEqual([0, 1])
  })

  test('경계값은 좋은 수로 친다', () => {
    const list = [at(0, 0.5, 0), at(1, 0.45, -1.5)]
    expect(xs(goodHintMoves(list, 1))).toEqual([0, 1])
  })

  test('최선이 패스면 패스만, 아니면 패스 후보는 뺀다', () => {
    const pass = { pass: true as const, rank: 1, blackWinRate: 0.5, blackLead: 0 }
    expect(goodHintMoves([pass, at(1, 0.5, 0)], 1)).toEqual([pass])
    expect(goodHintMoves([at(0, 0.5, 0), { ...pass, rank: 2 }], 1).map((c) => c.pass)).toEqual([false])
  })
})

describe('형세 문구', () => {
  const read = (blackLead: number, blackWinRate: number, approximate = false) => ({ blackLead, blackWinRate, approximate })

  test('집 차이도 승률 차이도 작으면 비슷하다고 말한다', () => {
    expect(describePosition(read(0.4, 0.55), null)).toBe('비슷해요')
    expect(describePosition(read(-0.7, 0.45), 1)).toBe('비슷해요')
  })

  test('집 차이는 작아도 승률이 기울면 조금 앞선다고 말한다', () => {
    expect(describePosition(read(0.35, 0.82), null)).toBe('흑이 조금 앞서요')
    expect(describePosition(read(-0.2, 0.3), 1)).toBe('AI가 조금 앞서요')
  })

  test('친구 대국은 흑·백으로 말한다', () => {
    expect(describePosition(read(3.4, 0.7), null)).toBe('흑이 약 3.5집 앞서요')
    expect(describePosition(read(-12.1, 0.1), null)).toBe('백이 약 12집 앞서요')
  })

  test('AI 대국은 나·AI로 말한다', () => {
    expect(describePosition(read(5, 0.8), 1)).toBe('내가 약 5집 앞서요')
    expect(describePosition(read(5, 0.8), -1)).toBe('AI가 약 5집 앞서요')
    expect(describePosition(read(-2, 0.4), -1)).toBe('내가 약 2집 앞서요')
  })

  test('간이 계산은 집 수를 말하지 않는다', () => {
    expect(describePosition(read(20, 0.92, true), null)).toBe('흑이 앞서 보여요')
    expect(describePosition(read(0.2, 0.52, true), null)).toBe('비슷해요')
  })
})
