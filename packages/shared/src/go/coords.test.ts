import { describe, expect, test } from 'bun:test'
import { gtpToMove, gtpToPoint, indexToGtp, moveToGtp, toGtpMoves } from './coords'

describe('GTP 좌표', () => {
  test('I 열을 건너뛴다', () => {
    expect(moveToGtp(8, 0, 19)).toBe('J19')
    expect(gtpToMove('J19', 19)).toEqual([8, 0])
  })
  test('왕복 변환', () => {
    for (const size of [9, 13, 19]) {
      for (const [x, y] of [[0, 0], [size - 1, size - 1], [3, 5]]) {
        expect(gtpToMove(moveToGtp(x, y, size), size)).toEqual([x, y])
      }
    }
  })
  test('범위 밖 좌표는 throw', () => {
    expect(() => gtpToMove('K5', 9)).toThrow()
    expect(() => gtpToMove('A10', 9)).toThrow()
    expect(() => gtpToMove('Z1', 19)).toThrow()
    expect(() => gtpToMove('pass', 19)).toThrow()
  })
  test('평면 인덱스', () => {
    expect(indexToGtp(0, 19)).toBe('A19')
    expect(indexToGtp(19 * 19 - 1, 19)).toBe('T1')
    expect(indexToGtp(81, 9)).toBe('pass')
  })
})

test('수순 → GTP 수 배열', () => {
  expect(toGtpMoves([
    { x: 3, y: 15, player: 1 },
    { x: 0, y: 0, player: -1, pass: true },
  ], 19)).toEqual([['B', 'D4'], ['W', 'pass']])
})

test('GTP → MovePoint', () => {
  expect(gtpToPoint('pass', 9)).toEqual({ pass: true })
  expect(gtpToPoint('A9', 9)).toEqual({ pass: false, x: 0, y: 0 })
})
