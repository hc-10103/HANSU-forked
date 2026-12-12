import { useState, type ReactNode } from 'react'
import {
  TUTORIAL_LESSONS,
  checkTutorialChoice,
  checkTutorialMove,
  findGroup,
  tutorialBoard,
  type Board,
  type Player,
  type TutorialPoint,
} from '@hansu/shared'
import ui from '../components/ui/ui.module.css'
import TopBar from '../components/ui/TopBar'
import FaceStone from '../components/ui/FaceStone'
import Celebration from '../components/ui/Celebration'
import PuzzleBoard from './puzzle/PuzzleBoard'
import styles from './TutorialScreen.module.css'

interface TutorialScreenProps {
  onBack: () => void
  onPlayAi: () => void
}

interface Attempt {
  ok: boolean
  message: string
  count: number
}

const STEP_KEY = 'hansu.tutorial.step'
const BOARD_VIEW = { x: 0, y: 0, width: 5, height: 5 }
const TOTAL = TUTORIAL_LESSONS.length

function readSavedStep(): number {
  try {
    const n = Number(localStorage.getItem(STEP_KEY) ?? 0)
    return Number.isInteger(n) && n >= 0 && n < TOTAL ? n : 0
  } catch {
    return 0
  }
}

function saveStep(step: number | null): void {
  try {
    if (step === null) localStorage.removeItem(STEP_KEY)
    else localStorage.setItem(STEP_KEY, String(step))
  } catch {
    return
  }
}

function highlight(line: string, terms: string[]): ReactNode[] {
  const parts: ReactNode[] = []
  let rest = line
  while (rest) {
    const hits = terms
      .map((term) => ({ term, at: rest.indexOf(term) }))
      .filter((hit) => hit.at >= 0)
      .sort((a, b) => a.at - b.at || b.term.length - a.term.length)
    const hit = hits[0]
    if (!hit) {
      parts.push(rest)
      break
    }
    if (hit.at > 0) parts.push(rest.slice(0, hit.at))
    parts.push(
      <strong key={parts.length} className={styles.term}>
        {hit.term}
      </strong>,
    )
    rest = rest.slice(hit.at + hit.term.length)
  }
  return parts
}

export default function TutorialScreen({ onBack, onPlayAi }: TutorialScreenProps) {
  const [index, setIndex] = useState(readSavedStep)
  const [completed, setCompleted] = useState(false)
  const [board, setBoard] = useState<Board>(() => tutorialBoard(TUTORIAL_LESSONS[index]))
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [lastMove, setLastMove] = useState<{ x: number; y: number; player: Player } | null>(null)
  const [spot, setSpot] = useState<TutorialPoint | null>(null)

  const lesson = TUTORIAL_LESSONS[index]
  const isLast = index === TOTAL - 1
  const solved = attempt?.ok === true

  const openLesson = (target: number) => {
    setIndex(target)
    setBoard(tutorialBoard(TUTORIAL_LESSONS[target]))
    setAttempt(null)
    setLastMove(null)
    setSpot(null)
  }

  const record = (ok: boolean, message: string) => {
    setAttempt((prev) => ({ ok, message, count: (prev?.count ?? 0) + 1 }))
  }

  const handlePlay = (x: number, y: number) => {
    if (solved || lesson.check.type === 'choice') return
    const res = checkTutorialMove(lesson, board, x, y)
    if (res.ok) {
      if (res.board) setBoard(res.board)
      setLastMove(res.board ? { x, y, player: 1 } : null)
      setSpot(res.board ? null : { x, y })
    }
    record(res.ok, res.message)
  }

  const handleChoice = (choice: number) => {
    const res = checkTutorialChoice(lesson, choice)
    record(res.ok, res.message)
  }

  const handleNext = () => {
    saveStep(index + 1)
    openLesson(index + 1)
  }

  const handleFinish = () => {
    saveStep(null)
    setCompleted(true)
  }

  const handleRestart = () => {
    saveStep(0)
    setCompleted(false)
    openLesson(0)
  }

  const topBar = (
    <TopBar
      title="바둑 배우기"
      onBack={onBack}
      backLabel="시작 화면으로 돌아가기"
      right={
        completed ? undefined : (
          <span className={styles.counter}>
            {index + 1}/{TOTAL}
          </span>
        )
      }
    />
  )

  if (completed) {
    return (
      <div className={ui.screen}>
        {topBar}
        <div className={styles.complete}>
          <Celebration winner={1} className={styles.celebration} />
          <h2 className={styles.completeTitle}>다 배웠어요!</h2>
          <p className={styles.completeText}>바둑 규칙 여섯 가지를 익혔어요</p>
          <ul className={styles.learned}>
            {TUTORIAL_LESSONS.map((l) => (
              <li key={l.id} className={styles.learnedItem}>
                <span className={styles.check} aria-hidden="true">
                  ✓
                </span>
                {l.title}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.stack}>
          <button type="button" className={`${ui.btn} ${ui.btnInk}`} onClick={onPlayAi}>
            AI와 대국하기
          </button>
          <button type="button" className={`${ui.btn} ${ui.btnSm} ${ui.btnPaper}`} onClick={handleRestart}>
            처음부터 다시 배우기
          </button>
        </div>
      </div>
    )
  }

  const libertyOf = lesson.check.type === 'liberty' ? lesson.check.of : null
  const liberties = (at: TutorialPoint) =>
    [...findGroup(board, at.x, at.y).liberties].map((key) => {
      const [x, y] = key.split(',').map(Number)
      return { x, y }
    })
  const marks = solved
    ? spot
      ? [spot]
      : libertyOf
        ? liberties(libertyOf)
        : lesson.reveal
    : lesson.marks
  const statusClass = attempt === null ? '' : attempt.ok ? `${ui.cardGood} ${styles.pop}` : `${ui.cardBad} ${styles.shake}`
  const statusLabel = attempt === null ? '해 보기' : attempt.ok ? '정답' : '다시 해 봐요'
  const statusMood = attempt === null ? 'thinking' : attempt.ok ? 'happy' : 'sad'

  return (
    <div className={ui.screen}>
      <div className={styles.top}>
        {topBar}
        <ol className={styles.steps} aria-label={`${TOTAL}단계 중 ${index + 1}단계`}>
          {TUTORIAL_LESSONS.map((l, i) => (
            <li
              key={l.id}
              className={`${styles.stepDot} ${i < index || (i === index && solved) ? styles.stepDone : i === index ? styles.stepNow : ''}`}
            />
          ))}
        </ol>
      </div>

      <section className={styles.lesson}>
        <span className={styles.stepChip}>{index + 1}단계</span>
        <h2 className={styles.lessonTitle}>{lesson.title}</h2>
        {lesson.body.map((line) => (
          <p key={line} className={styles.lessonText}>
            {highlight(line, lesson.terms)}
          </p>
        ))}
      </section>

      <PuzzleBoard
        board={board}
        view={BOARD_VIEW}
        boardSize={5}
        marks={marks}
        lastMove={lastMove}
        resultMove={lastMove}
        mood={lastMove ? 'correct' : null}
        hintArea={null}
        answer={null}
        interactive={!solved && lesson.check.type !== 'choice'}
        onPlay={handlePlay}
      />

      <div
        key={attempt?.count ?? 0}
        className={`${ui.card} ${styles.status} ${statusClass}`}
        role="status"
      >
        <FaceStone mood={statusMood} color="black" size={44} />
        <div className={styles.statusBody}>
          <span className={`${styles.statusLabel} ${attempt === null ? '' : attempt.ok ? styles.labelGood : styles.labelBad}`}>
            {statusLabel}
          </span>
          <p className={styles.statusText}>{attempt === null ? lesson.mission : attempt.message}</p>
        </div>
      </div>

      <div className={ui.spacer} />

      {!solved && lesson.check.type === 'choice' && (
        <div className={styles.row}>
          {lesson.check.choices.map((label, i) => (
            <button
              key={label}
              type="button"
              className={`${ui.btn} ${ui.btnSm} ${ui.btnPaper} ${styles.grow}`}
              onClick={() => handleChoice(i)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {solved && (
        <div className={styles.row}>
          <button
            type="button"
            className={`${ui.btn} ${ui.btnSm} ${ui.btnInk} ${styles.grow2}`}
            onClick={isLast ? handleFinish : handleNext}
          >
            {isLast ? '배우기 마치기' : '다음 단계로'}
          </button>
          <button
            type="button"
            className={`${ui.btn} ${ui.btnSm} ${ui.btnPaper} ${styles.grow}`}
            onClick={() => openLesson(index)}
          >
            다시 해 보기
          </button>
        </div>
      )}
    </div>
  )
}
