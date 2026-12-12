import { describe, expect, test } from 'bun:test'
import { findGroup } from './board'
import { TUTORIAL_LESSONS, checkTutorialChoice, checkTutorialMove, tutorialBoard, type TutorialLesson } from './tutorial'

const lesson = (id: string): TutorialLesson => TUTORIAL_LESSONS.find((l) => l.id === id)!
const empties = (l: TutorialLesson) => {
  const board = tutorialBoard(l)
  const out: [number, number][] = []
  board.forEach((row, y) => row.forEach((s, x) => s === 0 && out.push([x, y])))
  return { board, out }
}
const okPoints = (l: TutorialLesson) => {
  const { board, out } = empties(l)
  return out.filter(([x, y]) => checkTutorialMove(l, board, x, y).ok).map(([x, y]) => `${x},${y}`)
}

describe('튜토리얼 데이터', () => {
  test('기본 6단계, id는 겹치지 않고 판은 5x5', () => {
    expect(TUTORIAL_LESSONS.map((l) => l.id)).toEqual(['place', 'liberty', 'capture', 'forbidden', 'territory', 'result'])
    for (const l of TUTORIAL_LESSONS) {
      const board = tutorialBoard(l)
      expect(board).toHaveLength(5)
      for (const row of board) expect(row).toHaveLength(5)
    }
  })

  test('강조 단어는 설명 안에 실제로 있다', () => {
    for (const l of TUTORIAL_LESSONS) {
      for (const term of l.terms) expect(l.body.some((line) => line.includes(term))).toBe(true)
    }
  })

  test('집 단계는 정답 뒤 완성된 집 4점을 보여 준다', () => {
    const l = lesson('territory')
    const after = checkTutorialMove(l, tutorialBoard(l), 1, 2).board!
    expect(l.reveal).toHaveLength(4)
    for (const p of l.reveal) expect(after[p.y]![p.x]).toBe(0)
  })

  test('표시 점은 모두 빈 점이다', () => {
    for (const l of TUTORIAL_LESSONS) {
      const board = tutorialBoard(l)
      for (const m of l.marks) expect(board[m.y]![m.x]).toBe(0)
    }
  })
})

describe('단계별 정답', () => {
  test('돌 놓기: 가운데만 정답이고 놓은 판을 돌려준다', () => {
    expect(okPoints(lesson('place'))).toEqual(['2,2'])
    const r = checkTutorialMove(lesson('place'), tutorialBoard(lesson('place')), 2, 2)
    expect(r.board![2]![2]).toBe(1)
    expect(checkTutorialMove(lesson('place'), tutorialBoard(lesson('place')), 0, 0).message).toBe(lesson('place').retry)
  })

  test('숨구멍: 백돌 바로 옆 네 점만 정답', () => {
    expect(okPoints(lesson('liberty')).sort()).toEqual(['1,2', '2,1', '2,3', '3,2'])
    const r = checkTutorialMove(lesson('liberty'), tutorialBoard(lesson('liberty')), 2, 1)
    expect(findGroup(r.board!, 2, 2).liberties.size).toBe(3)
  })

  test('따내기: 마지막 숨구멍 하나만 정답이고 백돌이 사라진다', () => {
    expect(okPoints(lesson('capture'))).toEqual(['3,2'])
    const r = checkTutorialMove(lesson('capture'), tutorialBoard(lesson('capture')), 3, 2)
    expect(r.board![2]![2]).toBe(0)
  })

  test('둘 수 없는 자리: 백에 둘러싸인 두 점이 정답이고 판은 그대로', () => {
    expect(okPoints(lesson('forbidden')).sort()).toEqual(['0,0', '1,1'])
    expect(checkTutorialMove(lesson('forbidden'), tutorialBoard(lesson('forbidden')), 1, 1).board).toBeNull()
    expect(checkTutorialMove(lesson('forbidden'), tutorialBoard(lesson('forbidden')), 4, 4).ok).toBe(false)
  })

  test('집: 울타리 틈 하나만 정답이고 완성된 집은 4집', () => {
    expect(okPoints(lesson('territory'))).toEqual(['1,2'])
    const r = checkTutorialMove(lesson('territory'), tutorialBoard(lesson('territory')), 1, 2)
    const region = [[0, 0], [1, 0], [0, 1], [1, 1]]
    for (const [x, y] of region) expect(r.board![y]![x]).toBe(0)
    for (const [x, y] of [[2, 0], [2, 1], [0, 2], [1, 2]]) expect(r.board![y]![x]).toBe(1)
  })

  test('승패와 덤: 백이 정답, 판 누르기는 정답이 아님', () => {
    expect(checkTutorialChoice(lesson('result'), 1).ok).toBe(true)
    expect(checkTutorialChoice(lesson('result'), 0)).toEqual({ ok: false, board: null, message: lesson('result').retry })
    expect(checkTutorialMove(lesson('result'), tutorialBoard(lesson('result')), 0, 0).ok).toBe(false)
    expect(checkTutorialChoice(lesson('place'), 0).ok).toBe(false)
  })

  test('승패와 덤: 판의 집 수가 문제 문구와 맞다', () => {
    const board = tutorialBoard(lesson('result'))
    const count = (x0: number, x1: number) => board.flatMap((row) => row.slice(x0, x1)).filter((s) => s === 0).length
    expect(count(0, 2)).toBe(10)
    expect(count(4, 5)).toBe(5)
  })
})

describe('공통 규칙', () => {
  test('돌이 있는 점은 거부', () => {
    expect(checkTutorialMove(lesson('liberty'), tutorialBoard(lesson('liberty')), 2, 2)).toEqual({ ok: false, board: null, message: '빈 점에만 돌을 놓을 수 있어요' })
  })

  test('자살수는 따로 안내', () => {
    expect(checkTutorialMove(lesson('territory'), tutorialBoard(lesson('forbidden')), 1, 1).message).toBe('여기는 숨구멍이 없어서 둘 수 없어요')
  })
})
