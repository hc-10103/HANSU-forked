import { expect, test } from 'bun:test'
import { AI_LEVELS, AI_LEVEL_LABELS, LEVEL_VISITS, isAiLevel } from './level'

test('isAiLevel', () => {
  for (const level of AI_LEVELS) expect(isAiLevel(level)).toBe(true)
  for (const v of [0, 5, 2.5, '3', null]) expect(isAiLevel(v)).toBe(false)
})

test('모든 단계에 라벨과 탐색량이 있다', () => {
  for (const level of AI_LEVELS) {
    expect(AI_LEVEL_LABELS[level]).toBeTruthy()
    expect(LEVEL_VISITS[level]).toBeGreaterThan(0)
  }
})
