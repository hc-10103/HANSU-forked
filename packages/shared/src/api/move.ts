import type { AiLevel } from '../ai/level'
import type { BoardMove } from '../go/coords'
import type { BoardSize } from '../go/rules'

/**
 * POST /api/move — AI가 둘 수를 받는다.
 * 지금까지의 수순을 보내면, 다음 차례(AI)의 수를 돌려준다. 덤은 6.5 고정.
 */
export interface MoveRequest {
  boardSize: BoardSize
  /** 지금까지 둔 수 (판 좌표, 흑=1 백=-1, 패스는 pass: true) */
  moves: BoardMove[]
  level: AiLevel
}

/** AI의 수. 패스면 좌표가 없다 */
export type AiMove = { pass: true } | { pass: false; x: number; y: number }

export interface MoveResponse {
  move: AiMove
}
