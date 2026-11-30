import type { Stone } from '../go/board'
import type { BoardMove } from '../go/coords'
import type { DeadStone } from '../go/count'
import type { BoardSize } from '../go/rules'

/**
 * POST /api/count — 지금 판을 계가한다 (중국식 영역 계가, 덤 6.5).
 * 계가 신청(최소 수는 minCountMoves) 또는 연속 패스로 대국이 끝날 때 부른다.
 */
export interface CountRequest {
  boardSize: BoardSize
  moves: BoardMove[]
}

export interface CountResponse {
  /** 흑 점수 (살아 있는 돌 + 집) */
  blackScore: number
  /** 백 점수 (살아 있는 돌 + 집 + 덤) */
  whiteScore: number
  /** 이긴 쪽 (흑 1, 백 -1, 무승부 0) */
  winner: 1 | -1 | 0
  /** 결과 표기: 'B+3.5' | 'W+0.5' */
  result: string
  /** board[y][x]와 같은 모양. 1 흑 집, -1 백 집, 0 중립·살아 있는 돌 (판 위 집 표시용) */
  territory: Stone[][]
  /** 죽은 돌 (판 위 표시용) */
  deadStones: DeadStone[]
}
