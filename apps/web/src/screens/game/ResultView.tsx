import Celebration from '../../components/ui/Celebration'
import FaceStone from '../../components/ui/FaceStone'
import TopBar from '../../components/ui/TopBar'
import ui from '../../components/ui/ui.module.css'
import { score } from '../../game/logic'
import type { GameState, Player } from '../../game/types'
import { useGameContext } from '../../hooks/useGameContext'
import styles from '../GameScreen.module.css'

interface ResultViewProps {
  state: GameState
  playerColor: Player | null
  onClose: () => void
  onRestart: () => void
  onBackToMenu: () => void
}

function sideLabel(color: Player, playerColor: Player | null): string {
  const stone = color === 1 ? '흑' : '백'
  if (playerColor === null) return stone
  return `${color === playerColor ? '나' : 'AI'} · ${stone}`
}

function subtitleFor(state: GameState, diff: number, playerColor: Player | null): string {
  const stone = (color: Player) => (color === 1 ? '흑' : '백')
  if (state.gameEndReason === 'resign') {
    if (playerColor === null && state.winner !== null) return `${stone(state.winner === 1 ? -1 : 1)}이 기권했어요`
    return '기권으로 끝났어요'
  }
  if (state.winner === null) return '점수가 같아요'
  if (playerColor === null) return `${stone(state.winner)}이 ${Math.abs(diff)}집 차이로 이겼어요`
  const lost = state.winner !== playerColor
  return `${Math.abs(diff)}집 차이로 ${lost ? '졌어요' : '이겼어요'}`
}

export default function ResultView({
  state,
  playerColor,
  onClose,
  onRestart,
  onBackToMenu,
}: ResultViewProps) {
  const { dispatch } = useGameContext()
  const scores =
    state.gameEndReason === 'count'
      ? { black: state.countingBlackScore, white: state.countingWhiteScore }
      : score(state.board, state.captures, state.komi)
  const winner = state.winner
  const diff = scores.black - scores.white
  const title = winner === 1 ? '흑 승리' : winner === -1 ? '백 승리' : '무승부'

  return (
    <>
      <TopBar
        title="대국 결과"
        right={
          <button
            type="button"
            className={ui.iconBtn}
            onClick={onClose}
            aria-label="결과 닫고 바둑판 보기"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M6 6 L18 18 M18 6 L6 18"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        }
      />

      <div className={styles.resultCenter}>
        {winner ? <Celebration winner={winner} className={styles.celebration} /> : <FaceStone mood="basic" size={150} />}
        <h2>{title}</h2>
        <p>{subtitleFor(state, diff, playerColor)}</p>
      </div>

      {state.gameEndReason === 'resign' ? (
        <div className={`${styles.scoreCard} ${styles.resignCard}`}>
          {state.moves.length}수 만에 기권
        </div>
      ) : (
        <div className={styles.scoreCard}>
          <div className={styles.scoreSide}>
            <FaceStone color="black" size={32} />
            <div>
              <p className={styles.scoreLabel}>{sideLabel(1, playerColor)}</p>
              <p className={styles.scoreValue}>{scores.black}</p>
            </div>
          </div>
          <div className={styles.scoreSide}>
            <FaceStone color="white" size={32} />
            <div>
              <p className={styles.scoreLabel}>{sideLabel(-1, playerColor)}</p>
              <p className={styles.scoreValue}>{scores.white}</p>
              <p className={styles.scoreNote}>덤 {state.komi} 포함</p>
            </div>
          </div>
        </div>
      )}

      <div className={styles.resultButtons}>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnBamboo}`}
          onClick={() => dispatch({ type: 'ENTER_REVIEW' })}
        >
          복기하기
        </button>
        <button type="button" className={`${ui.btn} ${ui.btnPaper}`} onClick={onRestart}>
          다시 대국하기
        </button>
      </div>
      <button type="button" className={`${ui.btnText} ${styles.menuBack}`} onClick={onBackToMenu}>
        메뉴로 가기
      </button>
    </>
  )
}
