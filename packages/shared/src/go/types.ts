/** GTP/KataGo가 쓰는 색 표기 */
export type GtpColor = 'B' | 'W'

/** [색, 좌표] — 좌표는 "D4" 또는 "pass" */
export type GtpMove = [GtpColor, string]
