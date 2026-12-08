import { useEffect, useMemo, useRef, useState } from 'react'
import { score } from '../../game/logic'
import { evaluate } from '../../game/evaluate'
import { useGameContext } from '../../hooks/useGameContext'
import { useGamePersistence } from '../../hooks/useGamePersistence'
import { useKataGoAnalysis } from '../../hooks/useKataGoAnalysis'
import styles from './GamePanel.module.css'

interface GamePanelProps {
  onBackToMenu: () => void
}

/** Shows only controls relevant to the current phase so the board retains space; settings use a focus-trapping native dialog. */
export default function GamePanel({ onBackToMenu }: GamePanelProps) {
  const { state, dispatch } = useGameContext()
  const { saveSGF } = useGamePersistence(state)
  const [showSettings, setShowSettings] = useState(false)
  // 힌트 안내를 연 시점의 수 번호. 다음 수를 두면 안내가 저절로 닫힌다.
  const [hintAt, setHintAt] = useState<number | null>(null)
  const settingsRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (showSettings) settingsRef.current?.showModal()
    else settingsRef.current?.close()
  }, [showSettings])

  const scores = state.gameOver
    ? score(state.board, state.captures, state.komi)
    : null
  const evalResult = useMemo(
    () =>
      !state.gameOver &&
      (state.mode === 'play' || state.mode === 'review') &&
      state.history.length > 0
        ? evaluate(state.board, state.captures, state.komi)
        : null,
    [
      state.board,
      state.captures,
      state.gameOver,
      state.mode,
      state.history.length,
      state.komi,
    ],
  )

  // Real engine evaluation, available only in KataGo modes. Falls back to the
  // local heuristic when the analysis engine is not reachable.
  const kata = useKataGoAnalysis(state, state.moves.length > 0)
  const engineAnalysis = kata.analysis
  const useEngine = engineAnalysis !== null

  const isPlaying = state.mode === 'play' && !state.gameOver
  const isReview = state.mode === 'review'
  const isTry = state.mode === 'try'
  const blackLead = useEngine
    ? engineAnalysis.blackLead
    : evalResult
      ? evalResult.black - evalResult.white
      : null
  const blackWinRate = useEngine
    ? engineAnalysis.blackWinRate
    : evalResult
      ? evalResult.winRate
      : null
  const canTry = !isTry && state.moves.length > 0 && !state.gameOver
  const showHintNotice = hintAt === state.moves.length

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeading}>
        <div>
          <h2>대국 정보</h2>
        </div>
        <button
          className={styles.moreIconButton}
          type="button"
          onClick={() => setShowSettings(true)}
          aria-label="대국 설정"
        >
          설정
        </button>
      </div>

      {/* Mode indicator */}
      {isReview && (
        <div className={styles.modeTag}>
          복기 중 · {state.reviewIndex} / {state.moves.length}수
          <button
            className={styles.modeExit}
            onClick={() => dispatch({ type: 'EXIT_REVIEW' })}
          >
            나가기
          </button>
        </div>
      )}
      {isTry && (
        <div className={styles.modeTag}>
          놓아보기 · 자유롭게 놓아 보세요
          <button
            className={styles.modeExit}
            onClick={() => dispatch({ type: 'EXIT_TRY' })}
          >
            원래대로
          </button>
        </div>
      )}
      {state.countingMode === 'requested' && (
        <div className={styles.modeTag}>
          집 세는 중 · 결과를 확인해 주세요
          <button
            className={styles.modeExit}
            onClick={() => dispatch({ type: 'CANCEL_COUNT' })}
          >
            취소
          </button>
        </div>
      )}

      {/* Turn / Winner */}
      {isPlaying && state.countingMode === 'none' && (
        <div className={styles.turn} role="status" aria-live="polite">
          <div className={styles.turnMain}>
            <div
              className={`${styles.turnIndicator} ${state.currentPlayer === 1 ? styles.turnBlack : styles.turnWhite}`}
            />
            <span className={styles.turnText}>
              {isTry
                ? '놓아보는 중'
                : state.aiMode !== 'none' &&
                    state.aiMode.endsWith(
                      state.currentPlayer === 1 ? 'black' : 'white',
                    )
                  ? 'AI가 생각하는 중'
                  : state.currentPlayer === 1
                    ? '흑 차례'
                    : '백 차례'}
            </span>
          </div>
          <div className={styles.turnMetaGroup}>
            <span className={styles.gameMeta}>
              {state.moves.length}수 · {state.size}줄 · 덤 {state.komi}
            </span>
          </div>
        </div>
      )}
      {state.gameOver && !isReview && (
        <div className={styles.winner}>
          {state.winner === 1
            ? '흑 승리!'
            : state.winner === -1
              ? '백 승리!'
              : '무승부!'}
        </div>
      )}

      {!state.gameOver && state.countingMode === 'none' && (
        <div className={styles.playerCards}>
          <div
            className={`${styles.playerCard} ${state.currentPlayer === 1 && !state.gameOver ? styles.activePlayerCard : ''}`}
          >
            <span className={`${styles.playerStone} ${styles.turnBlack}`} />
            <span className={styles.playerName}>흑</span>
            <span className={styles.playerCaptures}>
              따낸 돌: {state.captures.black}
            </span>
          </div>
          <div
            className={`${styles.playerCard} ${state.currentPlayer === -1 && !state.gameOver ? styles.activePlayerCard : ''}`}
          >
            <span className={styles.playerName}>백</span>
            <span className={styles.playerCaptures}>
              따낸 돌: {state.captures.white}
            </span>
            <span className={`${styles.playerStone} ${styles.turnWhite}`} />
          </div>
        </div>
      )}

      {/* Evaluation */}
      {evalResult && state.countingMode === 'none' && (
        <div className={styles.evaluation}>
          <div className={styles.evalTitle}>
            {useEngine ? (
              <>
                KataGo 분석
                <span className={styles.evalVisits}>
                  {engineAnalysis.visits}회 탐색
                </span>
              </>
            ) : kata.error ? (
              <>
                엔진 연결 안 됨
                <span className={styles.evalVisits}>간이 계산으로 표시</span>
              </>
            ) : (
              '형세 판단 · 간이 계산'
            )}
          </div>
          <div className={styles.evalLead}>
            {blackLead === null
              ? '형세 판단'
              : blackLead > 0
                ? `흑 ${blackLead.toFixed(useEngine ? 1 : 0)}집 앞섬`
                : blackLead < 0
                  ? `백 ${Math.abs(blackLead).toFixed(useEngine ? 1 : 0)}집 앞섬`
                  : '형세 비슷'}
          </div>
          <div className={styles.winRateRow}>
            <span className={`${styles.evalPercent} ${styles.evalBlack}`}>
              흑 승률 {Math.round((blackWinRate ?? 0) * 100)}%
            </span>
            <div className={styles.winRateBar}>
              <div
                className={styles.winRateBlack}
                style={{ width: `${(blackWinRate ?? 0) * 100}%` }}
              />
            </div>
            <span className={`${styles.evalPercent} ${styles.evalWhite}`}>
              백 {Math.round((1 - (blackWinRate ?? 0)) * 100)}%
            </span>
          </div>
          {kata.error && (
            <p className={styles.evalError} role="status">
              {kata.error}
            </p>
          )}
        </div>
      )}

      {/* Scores */}
      {scores && (
        <div className={styles.scores}>
          <div className={styles.scoreItem}>
            <span>흑</span>
            <span className={styles.scoreValue}>{scores.black}집</span>
          </div>
          <div className={styles.scoreItem}>
            <span>백</span>
            <span className={styles.scoreValue}>{scores.white}집</span>
          </div>
          <div className={styles.komiNote}>덤 {state.komi}집 포함</div>
        </div>
      )}

      {/* Review nav */}
      {isReview && !isTry && (
        <>
          <div className={styles.buttons}>
            <button
              className={`${styles.btn} ${styles.btnNav}`}
              onClick={() => dispatch({ type: 'REVIEW_PREV' })}
              disabled={state.reviewIndex <= 0}
            >
              &lt; 이전 수
            </button>
            <button
              className={`${styles.btn} ${styles.btnNav}`}
              onClick={() => dispatch({ type: 'REVIEW_NEXT' })}
              disabled={state.reviewIndex >= state.moves.length}
            >
              다음 수 &gt;
            </button>
            <button
              className={`${styles.btn} ${styles.btnTry}`}
              onClick={() => dispatch({ type: 'ENTER_TRY' })}
            >
              놓아보기
            </button>
          </div>
        </>
      )}

      {/* Game controls */}
      {isPlaying && state.countingMode === 'none' && (
        <>
          <div className={`${styles.buttons} ${styles.primaryControls}`}>
            <button
              className={`${styles.btn} ${styles.btnHint}`}
              onClick={() =>
                setHintAt(showHintNotice ? null : state.moves.length)
              }
              aria-expanded={showHintNotice}
            >
              <span aria-hidden="true">💡</span> 힌트
            </button>
            <button
              className={`${styles.btn} ${styles.btnPass}`}
              onClick={() => dispatch({ type: 'PASS' })}
              disabled={!isPlaying}
            >
              패스
            </button>
            <button
              className={`${styles.btn} ${styles.btnUndo}`}
              onClick={() => dispatch({ type: 'UNDO' })}
              disabled={state.history.length === 0 || state.gameOver}
            >
              무르기
            </button>
            <button
              className={`${styles.btn} ${styles.btnResign}`}
              onClick={() => dispatch({ type: 'RESIGN' })}
              disabled={!isPlaying}
            >
              기권
            </button>
            <button
              className={`${styles.btn} ${styles.btnCount}`}
              onClick={() => dispatch({ type: 'REQUEST_COUNT' })}
              disabled={!isPlaying || state.moves.length < 2}
            >
              집 세기
            </button>
            <button
              className={`${styles.btn} ${styles.btnTry}`}
              onClick={() => dispatch({ type: 'ENTER_TRY' })}
              disabled={!canTry}
            >
              놓아보기
            </button>
          </div>
          {showHintNotice && (
            <p className={styles.hintNotice} role="status">
              <strong>힌트는 준비 중이에요.</strong>
              곧 어디를 보면 좋을지, 어떤 수가 좋은지 단계별로 알려드릴게요.
            </p>
          )}
        </>
      )}

      {/* Counting mode: accept / reject */}
      {state.countingMode === 'requested' && (
        <>
          <div className={styles.countResult}>
            {state.countingDeadStones.length > 0 && (
              <div className={styles.countDeadStones}>
                <div className={styles.countDeadTitle}>죽은 돌</div>
                <div className={styles.countDeadList}>
                  <span className={styles.countDeadNote}>
                    {state.countingDeadStones.filter((s) => s.color === 1)
                      .length > 0 &&
                      `흑 ${state.countingDeadStones.filter((s) => s.color === 1).length}개`}
                    {state.countingDeadStones.filter((s) => s.color === 1)
                      .length > 0 &&
                      state.countingDeadStones.filter((s) => s.color === -1)
                        .length > 0 &&
                      ' · '}
                    {state.countingDeadStones.filter((s) => s.color === -1)
                      .length > 0 &&
                      `백 ${state.countingDeadStones.filter((s) => s.color === -1).length}개`}
                  </span>
                </div>
              </div>
            )}
            <div className={styles.countRow}>
              <span className={styles.countLabel}>
                <span className={`${styles.miniStone} ${styles.miniBlack}`} />흑
              </span>
              <span className={styles.countValue}>
                {state.countingBlackScore}집
              </span>
            </div>
            <div className={styles.countRow}>
              <span className={styles.countLabel}>
                <span className={`${styles.miniStone} ${styles.miniWhite}`} />백
              </span>
              <span className={styles.countValue}>
                {state.countingWhiteScore}집 (덤 {state.komi} 포함)
              </span>
            </div>
            <div className={styles.countDiff}>
              {state.countingBlackScore > state.countingWhiteScore
                ? `흑 ${state.countingBlackScore - state.countingWhiteScore}집 승`
                : state.countingWhiteScore > state.countingBlackScore
                  ? `백 ${state.countingWhiteScore - state.countingBlackScore}집 승`
                  : '무승부'}
            </div>
          </div>
          <div className={styles.buttons}>
            <button
              className={`${styles.btn} ${styles.btnAccept}`}
              onClick={() => dispatch({ type: 'ACCEPT_COUNT' })}
            >
              수락
            </button>
            <button
              className={`${styles.btn} ${styles.btnReject}`}
              onClick={() => dispatch({ type: 'REJECT_COUNT' })}
            >
              거절
            </button>
          </div>
        </>
      )}

      {/* Try mode controls */}
      {isTry && (
        <div className={styles.buttons}>
          <button
            className={`${styles.btn} ${styles.btnUndo}`}
            onClick={() => dispatch({ type: 'UNDO' })}
            disabled={state.history.length === 0}
          >
            한 수 취소
          </button>
        </div>
      )}

      {/* Post-game actions */}
      {state.gameOver && !isReview && (
        <div className={`${styles.buttons} ${styles.primaryControls}`}>
          <button
            className={`${styles.btn} ${styles.btnReview}`}
            onClick={() => dispatch({ type: 'ENTER_REVIEW' })}
          >
            복기하기
          </button>
        </div>
      )}

      <p className={styles.panelHint}>
        돌의 표정은 활로(숨 쉴 자리) 수에 따라 바뀌어요. 활로가 적을수록 긴장해요.
      </p>
      <dialog
        ref={settingsRef}
        className={styles.settingsModal}
        aria-labelledby="settings-title"
        onClose={() => setShowSettings(false)}
      >
        <div className={styles.settingsHeader}>
          <span id="settings-title">대국 설정</span>
          <button
            className={styles.modalClose}
            type="button"
            onClick={() => setShowSettings(false)}
            aria-label="설정 닫기"
          >
            ×
          </button>
        </div>
        <div className={styles.settingsGrid}>
          <button
            className={styles.settingsButton}
            type="button"
            onClick={onBackToMenu}
          >
            메뉴로 돌아가기
          </button>
          <button
            className={styles.settingsButton}
            type="button"
            onClick={saveSGF}
            disabled={state.moves.length === 0}
          >
            SGF 기보 저장
          </button>
        </div>
      </dialog>
    </div>
  )
}
