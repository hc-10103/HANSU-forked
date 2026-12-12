import { findGroup, getNeighbors, placeStone, type Board, type Stone } from './board'

export interface TutorialPoint {
  x: number
  y: number
}

export type TutorialCheck =
  | { type: 'point'; targets: TutorialPoint[] }
  | { type: 'liberty'; of: TutorialPoint }
  | { type: 'capture' }
  | { type: 'forbidden' }
  | { type: 'choice'; choices: string[]; answer: number }

export interface TutorialLesson {
  id: string
  title: string
  body: string[]
  terms: string[]
  rows: string[]
  marks: TutorialPoint[]
  mission: string
  check: TutorialCheck
  success: string
  retry: string
  reveal: TutorialPoint[]
}

export interface TutorialResult {
  ok: boolean
  board: Board | null
  message: string
}

export const TUTORIAL_LESSONS: readonly TutorialLesson[] = [
  {
    id: 'place',
    title: '돌 놓기',
    body: ['바둑돌은 선이 만나는 점에 놓아요.', '흑이 먼저 두고, 흑과 백이 한 수씩 번갈아 둬요.'],
    terms: ['선이 만나는 점', '흑이 먼저'],
    rows: ['.....', '.....', '.....', '.....', '.....'],
    marks: [{ x: 2, y: 2 }],
    mission: '표시한 가운데 점에 흑돌을 놓아 보세요',
    check: { type: 'point', targets: [{ x: 2, y: 2 }] },
    success: '잘했어요! 이렇게 점 위에 돌을 놓아요',
    retry: '표시한 가운데 점을 눌러 보세요',
    reveal: [],
  },
  {
    id: 'liberty',
    title: '숨구멍',
    body: ['돌과 선으로 바로 이어진 빈 점을 숨구멍이라고 해요.', '가운데 백돌은 숨구멍이 4개예요.'],
    terms: ['숨구멍'],
    rows: ['.....', '.....', '..O..', '.....', '.....'],
    marks: [
      { x: 2, y: 1 },
      { x: 1, y: 2 },
      { x: 3, y: 2 },
      { x: 2, y: 3 },
    ],
    mission: '백돌의 숨구멍 하나를 흑돌로 막아 보세요',
    check: { type: 'liberty', of: { x: 2, y: 2 } },
    success: '좋아요! 백돌의 숨구멍이 3개로 줄었어요',
    retry: '백돌 바로 위, 아래, 왼쪽, 오른쪽 점 중 하나를 눌러 보세요',
    reveal: [],
  },
  {
    id: 'capture',
    title: '따내기',
    body: ['숨구멍을 모두 막으면 그 돌을 따내요.', '따낸 돌은 판에서 들어내요.'],
    terms: ['따내요'],
    rows: ['.....', '..X..', '.XO..', '..X..', '.....'],
    marks: [],
    mission: '백돌의 마지막 숨구멍을 막아 따내 보세요',
    check: { type: 'capture' },
    success: '백돌을 따냈어요!',
    retry: '백돌에 남은 숨구멍이 어디인지 찾아보세요',
    reveal: [],
  },
  {
    id: 'forbidden',
    title: '둘 수 없는 자리',
    body: ['숨구멍이 하나도 없는 자리에는 돌을 놓을 수 없어요.', '단, 놓자마자 상대 돌을 따낼 수 있으면 놓을 수 있어요.'],
    terms: ['숨구멍이 하나도 없는 자리', '상대 돌을 따낼 수 있으면'],
    rows: ['.O...', 'O.O..', '.O...', '.....', '.....'],
    marks: [],
    mission: '흑이 둘 수 없는 자리를 눌러 보세요',
    check: { type: 'forbidden' },
    success: '맞아요! 백돌에 둘러싸여 숨구멍이 없는 자리예요',
    retry: '여기는 둘 수 있어요. 사방이 백돌로 막힌 빈 점을 찾아보세요',
    reveal: [],
  },
  {
    id: 'territory',
    title: '집',
    body: ['내 돌로 빈틈없이 둘러싼 빈 점을 집이라고 해요.', '집이 많은 쪽이 이겨요.'],
    terms: ['집'],
    rows: ['..X..', '..X.O', 'X...O', '..OO.', '.....'],
    marks: [],
    mission: '한 수를 더 두어 왼쪽 위에 흑 집을 완성해 보세요',
    check: { type: 'point', targets: [{ x: 1, y: 2 }] },
    success: '흑 집 4집을 만들었어요!',
    retry: '흑돌 울타리에 뚫린 틈을 찾아보세요',
    reveal: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 'result',
    title: '승패와 덤',
    body: ['대국이 끝나면 집을 세어 더 많은 쪽이 이겨요.', '먼저 두는 흑이 유리해서, 백은 덤으로 6.5집을 더 받아요.'],
    terms: ['더 많은 쪽', '덤'],
    rows: ['..XO.', '..XO.', '..XO.', '..XO.', '..XO.'],
    marks: [],
    mission: '흑 집은 10집, 백 집은 5집이에요. 누가 이겼을까요?',
    check: { type: 'choice', choices: ['흑이 이겼어요', '백이 이겼어요'], answer: 1 },
    success: '맞아요! 백은 5집 + 덤 6.5집 = 11.5집이라 1.5집 차이로 이겨요',
    retry: '백 집에 덤 6.5집을 더해서 다시 비교해 보세요',
    reveal: [],
  },
]

const STONE: Record<string, Stone> = { '.': 0, X: 1, O: -1 }

export function tutorialBoard(lesson: TutorialLesson): Board {
  return lesson.rows.map((row) => [...row].map((c) => STONE[c] ?? 0))
}

function isTarget(targets: TutorialPoint[], x: number, y: number): boolean {
  return targets.some((t) => t.x === x && t.y === y)
}

export function checkTutorialMove(lesson: TutorialLesson, board: Board, x: number, y: number): TutorialResult {
  const check = lesson.check
  if (check.type === 'choice') return { ok: false, board: null, message: lesson.retry }
  if (board[y]?.[x] !== 0) return { ok: false, board: null, message: '빈 점에만 돌을 놓을 수 있어요' }

  const played = placeStone(board, x, y, 1, null)

  if (check.type === 'forbidden') {
    return played
      ? { ok: false, board: null, message: lesson.retry }
      : { ok: true, board: null, message: lesson.success }
  }

  if (!played) return { ok: false, board: null, message: '여기는 숨구멍이 없어서 둘 수 없어요' }

  const ok =
    check.type === 'point'
      ? isTarget(check.targets, x, y)
      : check.type === 'capture'
        ? played.captured > 0
        : getNeighbors(check.of.x, check.of.y, board.length).some(([nx, ny]) => nx === x && ny === y) &&
          findGroup(played.board, check.of.x, check.of.y).liberties.size < findGroup(board, check.of.x, check.of.y).liberties.size

  return ok
    ? { ok: true, board: played.board, message: lesson.success }
    : { ok: false, board: null, message: lesson.retry }
}

export function checkTutorialChoice(lesson: TutorialLesson, index: number): TutorialResult {
  const check = lesson.check
  const ok = check.type === 'choice' && check.answer === index
  return { ok, board: null, message: ok ? lesson.success : lesson.retry }
}
