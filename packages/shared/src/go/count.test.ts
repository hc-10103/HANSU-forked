import { describe, expect, test } from 'bun:test'
import { createEmptyBoard } from './board'
import { countFromOwnership, formatMargin, minCountMoves } from './count'

describe('countFromOwnership', () => {
  test('살아 있는 돌, 죽은 돌, 집, 덤을 센다', () => {
    const board = createEmptyBoard(5)
    board[0]![0] = 1
    board[0]![1] = -1
    board[0]![2] = 1
    const ownership = Array(25).fill(0)
    ownership[0] = 0.9 // 흑 돌, 흑 땅 → 산 돌
    ownership[1] = 0.8 // 백 돌인데 흑 땅 → 죽은 백 돌, 흑 집
    ownership[2] = -0.8 // 흑 돌인데 백 땅 → 죽은 흑 돌, 백 집
    ownership[3] = 0.9 // 흑 집
    ownership[4] = -0.9 // 백 집

    const r = countFromOwnership(board, ownership, 6.5)
    expect(r.deadStones).toEqual([{ x: 1, y: 0, color: -1 }, { x: 2, y: 0, color: 1 }])
    expect(r.territory[0]!.slice(0, 5)).toEqual([0, 1, -1, 1, -1])
    expect(r.blackScore).toBe(3) // 산 돌 1 + 집 2
    expect(r.whiteScore).toBe(8.5) // 집 2 + 덤 6.5
  })

  test('기준값(0.4) 이하는 중립', () => {
    const board = createEmptyBoard(5)
    board[0]![0] = 1
    board[0]![1] = -1
    const ownership = Array(25).fill(0)
    ownership[0] = -0.4
    ownership[1] = 0.4
    ownership[2] = 0.41
    ownership[3] = -0.41

    const r = countFromOwnership(board, ownership, 0)
    expect(r.deadStones).toEqual([])
    expect(r.territory[0]!.slice(0, 5)).toEqual([0, 0, 1, -1, 0])
    expect(r.blackScore).toBe(2)
    expect(r.whiteScore).toBe(2)
  })

  test('소유권 길이가 판과 다르면 오류', () => {
    expect(() => countFromOwnership(createEmptyBoard(5), [], 6.5)).toThrow('소유권')
  })
})

test('formatMargin', () => {
  expect(formatMargin(10, 7)).toBe('B+3')
  expect(formatMargin(10, 9.5)).toBe('B+0.5')
  expect(formatMargin(8, 11)).toBe('W+3')
  expect(formatMargin(8, 8)).toBe('Draw')
})

test('minCountMoves', () => {
  expect(minCountMoves(19)).toBe(150)
  expect(minCountMoves(13)).toBe(70)
  expect(minCountMoves(9)).toBe(34)
})
