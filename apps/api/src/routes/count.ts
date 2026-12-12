import { DEFAULT_KOMI, countFromOwnership, formatMargin, replayMoves, toGtpMoves, type CountResponse } from '@hansu/shared'
import type { AppDeps } from '../app'
import { CLIENT_CLOSED, error, json, readJson } from '../http'
import { checkBoardSize, checkMoves } from '../validate'

/** 계가는 죽은 돌 판정이 중요해서 형세 분석보다 많이 탐색한다 */
export const COUNT_VISITS = 500

export async function handleCount(req: Request, deps: AppDeps): Promise<Response> {
  const body = await readJson(req)
  if (!body) return error('요청 본문이 JSON 객체가 아닙니다', 400)

  const size = checkBoardSize(body.boardSize)
  if (!size.ok) return error(size.error, 400)
  const moves = checkMoves(body.moves, size.value)
  if (!moves.ok) return error(moves.error, 400)

  // 수순을 직접 두어 지금 판을 만든다 (화면이 보낸 판을 믿지 않음)
  const replay = replayMoves(moves.value, size.value)
  if (!replay.ok) return error(`moves[${replay.index}]는 둘 수 없는 수입니다`, 400)

  if (!deps.engine.isRunning()) return error('KataGo 엔진이 꺼져 있습니다', 503)

  try {
    const analysis = await deps.engine.analyze(
      {
        boardSize: size.value,
        komi: DEFAULT_KOMI,
        moves: toGtpMoves(moves.value, size.value),
        maxVisits: deps.visits?.count ?? COUNT_VISITS,
        includeOwnership: true,
      },
      { signal: req.signal },
    )
    if (!analysis.ownership) return error('KataGo가 소유권 정보를 주지 않았습니다', 500)

    const { blackScore, whiteScore, territory, deadStones } = countFromOwnership(replay.board, analysis.ownership, DEFAULT_KOMI)
    const res: CountResponse = {
      blackScore,
      whiteScore,
      winner: blackScore > whiteScore ? 1 : blackScore < whiteScore ? -1 : 0,
      result: formatMargin(blackScore, whiteScore),
      territory,
      deadStones,
    }
    return json(res)
  } catch (e) {
    if (req.signal.aborted) return error('요청이 취소되었습니다', CLIENT_CLOSED)
    return error(`계가 실패: ${e instanceof Error ? e.message : String(e)}`, 500)
  }
}
