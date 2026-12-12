import { useEffect, useRef } from 'react'
import type { AiLevel } from '@hansu/shared'
import type { GameState } from '../game/types'
import { saveRecord } from '../services/gameRecords'
import { formatGameResult } from '../game/result'

export function useGameAutoSave(state: GameState, aiLevel?: AiLevel) {
  const savedRef = useRef(false)

  useEffect(() => {
    if (state.gameOver && !savedRef.current && state.moves.length > 0) {
      savedRef.current = true
      const result = formatGameResult(state)
      saveRecord({
        id: Date.now().toString(),
        size: state.size,
        date: new Date().toLocaleString('ko-KR'),
        moves: [...state.moves],
        result,
        komi: state.komi,
        ...(state.aiMode === 'none'
          ? { opponent: 'friend' as const }
          : {
              opponent: 'ai' as const,
              playerColor: state.aiMode.endsWith('white') ? 1 : -1,
              aiLevel,
            }),
      })
    }
  }, [state, aiLevel])
}
