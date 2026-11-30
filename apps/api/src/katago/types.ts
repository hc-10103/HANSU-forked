import type { GtpColor, GtpMove } from '@hansu/shared'

/** 엔진에 보내는 분석 요청 (서버 내부용) */
export interface EngineQuery {
  boardSize: number
  komi: number
  /** 지금까지의 수순. 패스는 "pass" */
  moves?: GtpMove[]
  /** 수순 없이 미리 놓인 돌 (사활 문제 등) */
  initialStones?: GtpMove[]
  initialPlayer?: GtpColor
  /** 탐색량. 없으면 analysis.cfg의 maxVisits */
  maxVisits?: number
  /** 판의 각 점이 누구 땅인지 (계가용) */
  includeOwnership?: boolean
  /** 신경망이 본 각 점의 착수 확률 (약한 AI 착수용) */
  includePolicy?: boolean
}

export interface EngineQueryOptions {
  /** 요청이 취소되면 KataGo에 terminate를 보내 탐색을 멈춘다 */
  signal?: AbortSignal
  /** 클수록 먼저 처리 (AI 착수처럼 사용자가 기다리는 요청) */
  priority?: number
}

/** 후보 수 하나. 승률·집 차이는 흑 기준 */
export interface EngineCandidate {
  move: string
  blackWinRate: number
  blackLead: number
  visits: number
  /** 0이 최선 */
  order: number
  /** 이어지는 예상 수순 */
  pv: string[]
}

/** 엔진 분석 결과. 승률·집 차이·소유권은 모두 흑 기준으로 바꿔 둔다 */
export interface EngineAnalysis {
  /** 이 국면에서 둘 차례 */
  currentPlayer: GtpColor
  /** 흑 승률 0~1 */
  blackWinRate: number
  /** 흑이 앞선 집 수 (음수면 백 우세) */
  blackLead: number
  visits: number
  candidates: EngineCandidate[]
  /** 길이 size*size, 인덱스 y*size+x, +1 흑 땅 / -1 백 땅 */
  ownership?: number[]
  /** 길이 size*size+1 (마지막은 패스), 둘 수 없는 점은 -1 */
  policy?: number[]
}
