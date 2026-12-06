import { useCallback } from 'react'
import type { GameState } from '../game/types'
import { movesToSGF } from '../game/sgf'
import { formatGameResult } from '../game/result'
import { downloadSGF } from '../services/sgfDownload'
import { saveRecord } from '../services/gameRecords'

export function useGamePersistence(state: GameState) {
  const saveSGF = useCallback(() => {
    const result = formatGameResult(state)
    const sgf = movesToSGF(state.moves, state.size, result, state.komi)
    downloadSGF(sgf, `HANSU_${state.size}줄_${new Date().toISOString().slice(0, 10)}.sgf`)
  }, [state])

  const saveCurrentRecord = useCallback(() => {
    const result = formatGameResult(state, '진행 중')
    saveRecord({
      id: Date.now().toString(),
      size: state.size,
      date: new Date().toLocaleString('ko-KR'),
      moves: [...state.moves],
      result,
      komi: state.komi,
    })
    alert('대국을 저장했어요!')
  }, [state])

  return { saveSGF, saveRecord: saveCurrentRecord }
}
