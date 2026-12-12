import { useCallback, useEffect, useRef, useState } from 'react'
import { goodHintMoves, type Candidate } from '@hansu/shared'
import type { GameState, Move } from '../game/types'
import { analyzePosition, toBoardMoves, toBoardSize } from '../services/katagoApi'

export type HintStatus = 'closed' | 'loading' | 'ready' | 'error'

export interface HintController {
  status: HintStatus
  spots: Candidate[]
  error: string | null
  open: () => void
  close: () => void
  retry: () => void
}

interface HintState {
  phase: HintStatus
  moves: readonly Move[] | null
  moveCount: number | null
  spots: Candidate[]
  error: string | null
}

const CLOSED_STATE: HintState = {
  phase: 'closed',
  moves: null,
  moveCount: null,
  spots: [],
  error: null,
}

export function useHint(state: GameState): HintController {
  const [hint, setHint] = useState<HintState>(CLOSED_STATE)
  const abortRef = useRef<AbortController | null>(null)
  const reqIdRef = useRef(0)

  useEffect(() => {
    return () => {
      reqIdRef.current += 1
      abortRef.current?.abort()
      abortRef.current = null
    }
  }, [state.moves])

  const open = useCallback(() => {
    const reqId = ++reqIdRef.current
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const targetMoves = state.moves
    const moveCount = targetMoves.length

    setHint({
      phase: 'loading',
      moves: targetMoves,
      moveCount,
      spots: [],
      error: null,
    })

    Promise.resolve()
      .then(() =>
        analyzePosition(
          toBoardSize(state.size),
          toBoardMoves(targetMoves),
          controller.signal,
        ),
      )
      .then((res) => {
        if (reqId !== reqIdRef.current || controller.signal.aborted) return
        setHint({
          phase: 'ready',
          moves: targetMoves,
          moveCount,
          spots: goodHintMoves(res.candidates, res.toPlay),
          error: null,
        })
      })
      .catch((err: unknown) => {
        if (reqId !== reqIdRef.current || controller.signal.aborted) return
        setHint({
          phase: 'error',
          moves: targetMoves,
          moveCount,
          spots: [],
          error: err instanceof Error ? err.message : String(err),
        })
      })
  }, [state.moves, state.size])

  const close = useCallback(() => {
    reqIdRef.current += 1
    abortRef.current?.abort()
    abortRef.current = null
    setHint(CLOSED_STATE)
  }, [])

  const active =
    hint.phase !== 'closed' &&
    hint.moves === state.moves &&
    hint.moveCount === state.moves.length

  return {
    status: active ? hint.phase : 'closed',
    spots: active ? hint.spots : [],
    error: active ? hint.error : null,
    open,
    close,
    retry: open,
  }
}
