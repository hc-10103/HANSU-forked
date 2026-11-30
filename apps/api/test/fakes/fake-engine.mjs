/**
 * 가짜 KataGo 분석 엔진. 실제 KataGo 없이 통신 처리를 검증한다.
 * 일부러 넣은 함정:
 *  - isDuringSearch: true 중간 보고 (무시해야 함)
 *  - 없는 id의 응답 (무시해야 함)
 *  - "둘 차례" 기준 값 (서버가 흑 기준으로 바꿔야 함)
 * maxVisits가 999면 에러 응답을 보낸다.
 */
import { createInterface } from 'node:readline'

const rl = createInterface({ input: process.stdin, terminal: false })
const write = (obj) => process.stdout.write(JSON.stringify(obj) + '\n')

rl.on('line', (line) => {
  const q = JSON.parse(line)
  if (q.maxVisits === 999) return write({ id: q.id, error: 'bad query' })

  const moves = q.moves ?? []
  const black = moves.filter((m) => m[0] === 'B').length
  const white = moves.filter((m) => m[0] === 'W').length
  const currentPlayer = black > white ? 'W' : 'B'

  write({ id: q.id, isDuringSearch: true, rootInfo: { winrate: 0.99 } })
  write({ id: 'nobody', rootInfo: { winrate: 0.01 } })

  const res = {
    id: q.id,
    rootInfo: { winrate: 0.25, scoreLead: -12.5, visits: 400, currentPlayer },
    moveInfos: [
      { move: 'Q16', winrate: 0.26, scoreLead: -11, visits: 120, order: 1, pv: ['Q16'] },
      { move: 'D4', winrate: 0.24, scoreLead: -13, visits: 180, order: 0, pv: ['D4', 'Q4'] },
    ],
  }
  if (q.includeOwnership) res.ownership = [0.5, -0.5, 0]
  if (q.includePolicy) res.policy = [0.8, -1, 0.2]
  write(res)
})
rl.on('close', () => process.exit(0))
