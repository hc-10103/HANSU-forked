import { describe, expect, test } from 'bun:test'
import { createEmptyBoard, placeStone, replayMoves, type Board } from './board'

/** 그림으로 판 만들기: X=흑, O=백, .=빈 점 */
function draw(rows: string[]): Board {
  return rows.map((row) => [...row].map((c) => (c === 'X' ? 1 : c === 'O' ? -1 : 0)))
}

describe('placeStone', () => {
  test('빈 점에 놓는다', () => {
    const r = placeStone(createEmptyBoard(5), 2, 2, 1, null)
    expect(r?.board[2]![2]).toBe(1)
    expect(r?.captured).toBe(0)
  })

  test('이미 돌이 있으면 둘 수 없다', () => {
    const board = draw(['X....', '.....', '.....', '.....', '.....'])
    expect(placeStone(board, 0, 0, -1, null)).toBeNull()
  })

  test('활로가 없어진 상대 돌을 따낸다', () => {
    const board = draw(['.X...', 'XO...', '.X...', '.....', '.....'])
    const r = placeStone(board, 2, 1, 1, null)
    expect(r?.captured).toBe(1)
    expect(r?.board[1]![1]).toBe(0)
  })

  test('자살수는 둘 수 없다', () => {
    const board = draw(['.X...', 'X....', '.....', '.....', '.....'])
    expect(placeStone(board, 0, 0, -1, null)).toBeNull()
  })

  test('따내는 수는 놓는 순간 활로가 없어도 둘 수 있다', () => {
    // 흑이 (0,0)에 두면 활로는 없지만 백 (1,0)을 따낸다
    const board = draw(['.OX..', 'OX...', '.....', '.....', '.....'])
    const r = placeStone(board, 0, 0, 1, null)
    expect(r?.captured).toBe(1)
    expect(r?.board[0]![1]).toBe(0)
  })
})

describe('replayMoves', () => {
  test('수순대로 두고 따낸 돌을 반영한다', () => {
    const r = replayMoves([
      { x: 1, y: 0, player: 1 },
      { x: 1, y: 1, player: -1 },
      { x: 0, y: 1, player: 1 },
      { x: 4, y: 4, player: -1 },
      { x: 2, y: 1, player: 1 },
      { x: 4, y: 3, player: -1 },
      { x: 1, y: 2, player: 1 }, // 백 (1,1) 따냄
    ], 5)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.board[1]![1]).toBe(0)
  })

  test('패를 바로 되따내는 수는 거절', () => {
    // 패 모양: 흑이 (2,1)을 따낸 직후 백이 (1,1)에서 바로 되따냄
    const r = replayMoves([
      { x: 1, y: 0, player: 1 }, { x: 2, y: 0, player: -1 },
      { x: 0, y: 1, player: 1 }, { x: 3, y: 1, player: -1 },
      { x: 1, y: 2, player: 1 }, { x: 2, y: 2, player: -1 },
      { x: 4, y: 4, player: 1 }, { x: 1, y: 1, player: -1 },
      { x: 2, y: 1, player: 1 }, // 백 (1,1) 따냄
      { x: 1, y: 1, player: -1 }, // 바로 되따냄 → 패 위반
    ], 5)
    expect(r).toEqual({ ok: false, index: 9 })
  })

  test('패스는 판을 바꾸지 않는다', () => {
    const r = replayMoves([{ x: 0, y: 0, player: 1, pass: true }], 5)
    expect(r).toEqual({ ok: true, board: createEmptyBoard(5) })
  })
})
