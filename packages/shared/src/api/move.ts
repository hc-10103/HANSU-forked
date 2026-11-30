import type { AiLevel } from '../ai/level'
import type { BoardMove, MovePoint } from '../go/coords'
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

export interface MoveResponse {
  move: MovePoint
}
