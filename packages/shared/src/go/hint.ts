import type { Candidate } from '../api/analyze'
import type { Player } from './board'

export const GOOD_HINT_WIN_RATE_LOSS = 0.05
export const GOOD_HINT_LEAD_LOSS = 1.5

export function goodHintMoves(candidates: readonly Candidate[], toPlay: Player): Candidate[] {
  const best = candidates[0]
  if (!best) return []
  if (best.pass) return [best]
  return candidates.filter(
    (c) =>
      !c.pass &&
      (best.blackWinRate - c.blackWinRate) * toPlay <= GOOD_HINT_WIN_RATE_LOSS &&
      (best.blackLead - c.blackLead) * toPlay <= GOOD_HINT_LEAD_LOSS,
  )
}

export interface PositionReading {
  blackLead: number
  blackWinRate: number
  approximate?: boolean
}

export function describePosition(reading: PositionReading, playerColor: Player | null): string {
  const lead = Math.round(Math.abs(reading.blackLead) * 2) / 2
  const edge = reading.blackWinRate - 0.5
  let leader: Player | null = null
  if (lead >= 1) leader = reading.blackLead > 0 ? 1 : -1
  else if (Math.abs(edge) >= 0.1) leader = edge > 0 ? 1 : -1
  if (leader === null) return '비슷해요'
  const name = playerColor === null ? (leader === 1 ? '흑이' : '백이') : leader === playerColor ? '내가' : 'AI가'
  if (reading.approximate) return `${name} 앞서 보여요`
  if (lead < 1) return `${name} 조금 앞서요`
  return `${name} 약 ${lead}집 앞서요`
}
