import type { BoardHint } from '../../components/board/GoBoard'
import FaceStone from '../../components/ui/FaceStone'
import TopBar, { MoreDots } from '../../components/ui/TopBar'
import ui from '../../components/ui/ui.module.css'
import type { GameState, Player } from '../../game/types'
import { useGameContext } from '../../hooks/useGameContext'
import { useHint, type HintController } from '../../hooks/useHint'
import BoardStage from './BoardStage'
import styles from '../GameScreen.module.css'

interface GameBoardViewProps {
  state: GameState
  title: string
  playerColor: Player | null
  onBackToMenu: () => void
  onOpenMenu: () => void
}

function isAiTurn(state: GameState): boolean {
  if (state.aiMode === 'none') return false
  return state.aiMode.endsWith(state.currentPlayer === 1 ? 'black' : 'white')
}

function playerName(color: Player, playerColor: Player | null): string {
  if (playerColor === null) return color === 1 ? '흑' : '백'
  return color === playerColor ? '나' : 'AI'
}

function turnText(state: GameState, playerColor: Player | null): string {
  if (isAiTurn(state)) return 'AI가 생각하는 중이에요'
  if (playerColor === null) return state.currentPlayer === 1 ? '흑 차례예요' : '백 차례예요'
  return '내 차례예요'
}

function PlayerCards({ state, playerColor }: { state: GameState; playerColor: Player | null }) {
  const aiTurn = isAiTurn(state)
  const colors: Player[] = [1, -1]

  return (
    <div className={styles.players}>
      {colors.map((color) => {
        const active = state.currentPlayer === color && !state.gameOver
        const mood = active ? (aiTurn ? 'thinking' : 'happy') : 'basic'
        const captures = color === 1 ? state.captures.black : state.captures.white
        return (
          <div
            key={color}
            className={`${styles.playerCard} ${active ? styles.activePlayer : ''}`}
          >
            <FaceStone color={color === 1 ? 'black' : 'white'} mood={mood} size={36} />
            <div className={styles.playerInfo}>
              <p className={styles.playerName}>{playerName(color, playerColor)}</p>
              <p className={styles.captures}>따낸 돌 {captures}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function HintStatusCard({ hint }: { hint: HintController }) {
  if (hint.status === 'error') {
    return (
      <div className={`${ui.card} ${ui.cardBad} ${styles.hintCard}`}>
        <FaceStone mood="sad" size={44} />
        <div className={styles.hintBody}>
          <p className={`${ui.cardTitle} ${styles.danger}`}>힌트를 가져오지 못했어요</p>
          <p className={styles.hintErrorMeta}>KataGo 서버가 켜져 있는지 확인해 주세요</p>
        </div>
      </div>
    )
  }

  let title = ''
  let meta: string | null = null

  if (hint.status === 'loading') {
    title = '힌트를 찾는 중이에요'
    meta = 'KataGo가 생각하고 있어요'
  } else if (hint.status === 'ready') {
    const first = hint.spots[0]
    if (!first) {
      title = '추천할 수를 찾지 못했어요'
    } else if (first.pass) {
      title = '지금은 패스해도 괜찮아요'
    } else if (hint.spots.length === 1) {
      title = '표시한 자리가 좋아요'
    } else {
      title = `좋은 자리 ${hint.spots.length}곳을 표시했어요`
      meta = '이 중 어디에 둬도 좋아요'
    }
  }

  return (
    <div className={`${ui.card} ${ui.cardGood} ${styles.hintCard}`}>
      <FaceStone mood="thinking" size={44} />
      <div className={styles.hintBody}>
        <p className={styles.hintTitle}>{title}</p>
        {meta && <p className={styles.hintMeta}>{meta}</p>}
      </div>
    </div>
  )
}

function StatusCard({
  state,
  playerColor,
  hint,
}: {
  state: GameState
  playerColor: Player | null
  hint: HintController
}) {
  if (state.countingMode === 'loading') {
    return (
      <div className={`${ui.card} ${styles.countStatus}`}>
        <p className={ui.cardTitle}>집을 세는 중이에요</p>
        <p className={styles.hintErrorMeta}>KataGo가 죽은 돌과 집을 살펴보고 있어요</p>
      </div>
    )
  }

  if (state.countingMode === 'requested') {
    const black = state.countingBlackScore
    const white = state.countingWhiteScore
    const verdict =
      black > white ? `흑 ${Math.abs(black - white)}집 승` : white > black ? `백 ${Math.abs(black - white)}집 승` : '무승부'
    return (
      <div className={`${ui.card} ${styles.countStatus}`}>
        <p className={ui.cardTitle}>
          흑 {black}집 · 백 {white}집 (덤 {state.komi} 포함)
        </p>
        <p className={ui.cardText}>{verdict}</p>
        {state.countingSource === 'local' && (
          <p className={styles.hintErrorMeta}>KataGo로 세지 못해 간이 계산으로 셌어요</p>
        )}
      </div>
    )
  }

  if (!state.gameOver && hint.status !== 'closed') {
    return <HintStatusCard hint={hint} />
  }

  return (
    <div className={`${ui.card} ${styles.status}`}>
      <span className={`${styles.dot} ${state.currentPlayer === -1 ? styles.dotWhite : ''}`} />
      <p className={ui.cardTitle}>{turnText(state, playerColor)}</p>
      <span className={styles.statusMeta}>{state.moves.length}수</span>
    </div>
  )
}

export default function GameBoardView({
  state,
  title,
  playerColor,
  onBackToMenu,
  onOpenMenu,
}: GameBoardViewProps) {
  const { dispatch } = useGameContext()
  const hint = useHint(state)
  const aiTurn = isAiTurn(state)
  // In an AI game, undo only once the human has a move to take back
  const canUndo =
    playerColor === null
      ? state.history.length > 0
      : state.moves.some((move) => move.player === playerColor)

  let boardHint: BoardHint | undefined
  if (
    !state.gameOver &&
    state.countingMode === 'none' &&
    hint.status === 'ready'
  ) {
    const points = hint.spots.flatMap((c) => (c.pass ? [] : [{ x: c.x, y: c.y }]))
    if (points.length > 0) boardHint = { points }
  }

  let actions: React.ReactNode
  if (state.gameOver) {
    actions = (
      <button
        type="button"
        className={`${ui.btn} ${ui.btnSm} ${ui.btnBamboo}`}
        onClick={() => dispatch({ type: 'ENTER_REVIEW' })}
      >
        복기하기
      </button>
    )
  } else if (state.countingMode === 'requested') {
    actions = (
      <div className={styles.actions}>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnSm} ${ui.btnInk}`}
          onClick={() => dispatch({ type: 'ACCEPT_COUNT' })}
        >
          결과 확인
        </button>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnSm} ${ui.btnPaper}`}
          onClick={() => dispatch({ type: 'REJECT_COUNT' })}
        >
          계속 두기
        </button>
      </div>
    )
  } else if (state.countingMode === 'loading') {
    actions = (
      <div className={styles.actions}>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnSm} ${ui.btnInk}`}
          disabled
        >
          집 세는 중…
        </button>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnSm} ${ui.btnPaper}`}
          onClick={() => dispatch({ type: 'REJECT_COUNT' })}
        >
          계속 두기
        </button>
      </div>
    )
  } else if (hint.status === 'loading') {
    actions = (
      <div className={styles.actions}>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnSm} ${ui.btnBamboo}`}
          disabled
        >
          힌트 찾는 중…
        </button>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnSm} ${ui.btnPaper}`}
          onClick={hint.close}
        >
          힌트 닫기
        </button>
      </div>
    )
  } else if (hint.status === 'ready') {
    actions = (
      <button
        type="button"
        className={`${ui.btn} ${ui.btnSm} ${ui.btnPaper}`}
        onClick={hint.close}
      >
        힌트 닫기
      </button>
    )
  } else if (hint.status === 'error') {
    actions = (
      <div className={styles.actions}>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnSm} ${ui.btnBamboo}`}
          onClick={hint.retry}
        >
          다시 시도
        </button>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnSm} ${ui.btnPaper}`}
          onClick={hint.close}
        >
          힌트 닫기
        </button>
      </div>
    )
  } else {
    actions = (
      <div className={styles.actions}>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnSm} ${ui.btnBamboo}`}
          disabled={aiTurn}
          onClick={hint.open}
        >
          힌트 보기
        </button>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnSm} ${ui.btnPaper}`}
          disabled={aiTurn || !canUndo}
          onClick={() => dispatch({ type: 'UNDO' })}
        >
          한 수 무르기
        </button>
      </div>
    )
  }

  return (
    <>
      <TopBar
        title={title}
        onBack={onBackToMenu}
        backLabel="메뉴로 돌아가기"
        right={
          <button
            type="button"
            className={ui.iconBtn}
            onClick={onOpenMenu}
            aria-label="더 보기 (패스, 집 세기, 기권, 기보 저장)"
          >
            <MoreDots />
          </button>
        }
      />
      <PlayerCards state={state} playerColor={playerColor} />
      <BoardStage hint={boardHint}>
        <StatusCard state={state} playerColor={playerColor} hint={hint} />
      </BoardStage>
      {actions}
    </>
  )
}
