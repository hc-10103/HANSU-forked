/** 기본 덤. 앱 전체(대국 설정, 계가, 기보, 서버 분석 기본값)가 이 값을 쓴다 */
export const DEFAULT_KOMI = 6.5

/** 지원하는 판 크기 */
export const BOARD_SIZES = [9, 13, 19] as const
export type BoardSize = (typeof BOARD_SIZES)[number]

export function isBoardSize(v: unknown): v is BoardSize {
  return BOARD_SIZES.includes(v as BoardSize)
}
