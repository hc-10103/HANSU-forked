import { isBoardSize, type BoardMove, type BoardSize } from '@hansu/shared'

/** 검증 결과: 성공이면 값, 실패면 사용자에게 보여 줄 메시지 */
export type Checked<T> = { ok: true; value: T } | { ok: false; error: string }

const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

export function checkBoardSize(v: unknown): Checked<BoardSize> {
  return isBoardSize(v) ? { ok: true, value: v } : { ok: false, error: 'boardSize는 9, 13, 19 중 하나여야 합니다' }
}

/** 수순 검증: 좌표가 판 안인지, 색이 흑(1)·백(-1)인지. 같은 점 중복·따내기 같은 규칙은 KataGo가 판단한다 */
export function checkMoves(v: unknown, size: BoardSize): Checked<BoardMove[]> {
  if (!Array.isArray(v)) return { ok: false, error: 'moves는 배열이어야 합니다' }
  // 한 판에서 나올 수 있는 수보다 훨씬 많으면 거절 (서버 보호)
  if (v.length > size * size * 3) return { ok: false, error: 'moves가 너무 깁니다' }

  const moves: BoardMove[] = []
  for (const [i, m] of v.entries()) {
    if (!m || typeof m !== 'object') return { ok: false, error: `moves[${i}] 형식이 잘못되었습니다` }
    const { x, y, player, pass } = m as Record<string, unknown>
    if (player !== 1 && player !== -1) return { ok: false, error: `moves[${i}].player는 1(흑) 또는 -1(백)이어야 합니다` }
    if (pass === true) {
      moves.push({ x: 0, y: 0, player, pass: true })
      continue
    }
    if (!isInt(x) || !isInt(y) || x < 0 || y < 0 || x >= size || y >= size) {
      return { ok: false, error: `moves[${i}] 좌표가 판 밖입니다` }
    }
    moves.push({ x, y, player })
  }
  return { ok: true, value: moves }
}
