import { DEFAULT_KOMI, LEVEL_VISITS, gtpToMove, isAiLevel, toGtpMoves, type AiMove, type MoveResponse } from '@hansu/shared'
import type { AppDeps } from '../app'
import { CLIENT_CLOSED, error, json, readJson } from '../http'
import { chooseMove } from '../katago/strength'
import { checkBoardSize, checkMoves } from '../validate'

/** AI 착수는 사용자가 기다리는 요청이라 분석보다 먼저 처리 */
const MOVE_PRIORITY = 10

export async function handleMove(req: Request, deps: AppDeps): Promise<Response> {
  const body = await readJson(req)
  if (!body) return error('요청 본문이 JSON 객체가 아닙니다', 400)

  const size = checkBoardSize(body.boardSize)
  if (!size.ok) return error(size.error, 400)
  const moves = checkMoves(body.moves, size.value)
  if (!moves.ok) return error(moves.error, 400)
  if (!isAiLevel(body.level)) return error('level은 1~4 중 하나여야 합니다', 400)
  const level = body.level

  if (!deps.engine.isRunning()) return error('KataGo 엔진이 꺼져 있습니다', 503)

  try {
    const analysis = await deps.engine.analyze(
      {
        boardSize: size.value,
        komi: DEFAULT_KOMI,
        moves: toGtpMoves(moves.value, size.value),
        maxVisits: LEVEL_VISITS[level],
        includePolicy: level < 4,
      },
      { signal: req.signal, priority: MOVE_PRIORITY },
    )
    const gtp = chooseMove(analysis, level, size.value, deps.random)
    let move: AiMove = { pass: true }
    if (gtp !== 'pass') {
      const [x, y] = gtpToMove(gtp, size.value)
      move = { pass: false, x, y }
    }
    const res: MoveResponse = { move }
    return json(res)
  } catch (e) {
    if (req.signal.aborted) return error('요청이 취소되었습니다', CLIENT_CLOSED)
    return error(`AI 착수 실패: ${e instanceof Error ? e.message : String(e)}`, 500)
  }
}
