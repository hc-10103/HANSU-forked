import { expect, test } from 'bun:test'
import { isBoardSize } from './rules'

test('isBoardSize', () => {
  for (const v of [9, 13, 19]) expect(isBoardSize(v)).toBe(true)
  for (const v of [0, 7, 18, '19', null]) expect(isBoardSize(v)).toBe(false)
})
