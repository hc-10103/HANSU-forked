import { useEffect } from 'react'
import type { GameRecord } from '../game/types'
import GoBoard from '../components/board/GoBoard'
import GamePanel from '../components/panel/GamePanel'
import { useGameContext } from '../hooks/useGameContext'
import { useGameAI } from '../hooks/useGameAI'
import { useGameAutoSave } from '../hooks/useGameAutoSave'
import styles from './GameScreen.module.css'

interface GameScreenProps {
  onBackToMenu: () => void
  pendingRecord?: GameRecord | null
  onRecordLoaded?: () => void
}

/** Reserves space for controls and lets the square board fit the remaining viewport; loads records without owning game rules. */
export default function GameScreen({
  onBackToMenu,
  pendingRecord,
  onRecordLoaded,
}: GameScreenProps) {
  const { state, dispatch } = useGameContext()
  useGameAI(state, dispatch)
  useGameAutoSave(state)

  useEffect(() => {
    if (pendingRecord) {
      dispatch({ type: 'LOAD_RECORD', record: pendingRecord })
      onRecordLoaded?.()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <header className={styles.header}>
        <div className={styles.brand}>
          HANSU<span>.</span>
        </div>
        <span className={styles.headerMeta}>
          {state.size}줄 · 덤 {state.komi}집 ·{' '}
          {state.aiMode === 'none'
            ? '2인 대국'
            : state.aiMode.startsWith('katago')
              ? 'KataGo'
              : '기본 AI'}
        </span>
        <button className={styles.back} onClick={onBackToMenu}>
          ← 메뉴로
        </button>
      </header>
      <div className={styles.gameArea}>
        <section className={styles.boardStage} aria-label="대국 바둑판">
          <div className={styles.boardHeading}>
            <h1>
              {state.mode === 'review'
                ? '복기'
                : state.mode === 'try'
                  ? '놓아보기'
                  : '대국 중'}
            </h1>
            <span>
              {state.moves.length}수
              {state.gameOver ? ' · 종료' : ''}
            </span>
          </div>
          <div className={styles.boardViewport}>
            <div className={styles.boardWrapper}>
              <GoBoard key={state.size} />
            </div>
          </div>
          <div className={styles.boardFoot}>
            <span>흑 먼저 · 덤 {state.komi}집</span>
            <span>주황 점 = 마지막 수</span>
          </div>
        </section>
        <GamePanel onBackToMenu={onBackToMenu} />
      </div>
    </>
  )
}
