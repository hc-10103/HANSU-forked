import { afterEach, describe, expect, test } from 'bun:test'
import { fileURLToPath } from 'node:url'
import { KataGoEngine } from '../src/katago/engine'

const fake = (name: string) => fileURLToPath(new URL(`./fakes/${name}`, import.meta.url))

let engine: KataGoEngine

function startWith(name: string): KataGoEngine {
  engine = new KataGoEngine()
  engine.start({ katagoPath: '', modelPath: '', configPath: '', argv: [process.execPath, fake(name)] })
  return engine
}

async function waitFor(check: () => boolean, ms = 2000): Promise<void> {
  const end = Date.now() + ms
  while (!check()) {
    if (Date.now() > end) throw new Error('시간 초과')
    await Bun.sleep(20)
  }
}

afterEach(async () => {
  await engine?.stop()
})

describe('KataGoEngine', () => {
  test('백 차례 결과를 흑 기준으로 바꾼다', async () => {
    const result = await startWith('fake-engine.mjs').analyze({
      boardSize: 19,
      komi: 6.5,
      moves: [['B', 'D4'], ['W', 'Q16'], ['B', 'D16']],
    })
    expect(result.currentPlayer).toBe('W')
    expect(result.blackWinRate).toBeCloseTo(0.75)
    expect(result.blackLead).toBeCloseTo(12.5)
    expect(result.visits).toBe(400)
  })

  test('흑 차례면 값을 그대로 쓴다', async () => {
    const result = await startWith('fake-engine.mjs').analyze({ boardSize: 19, komi: 6.5, moves: [['B', 'D4'], ['W', 'Q16']] })
    expect(result.currentPlayer).toBe('B')
    expect(result.blackWinRate).toBeCloseTo(0.25)
    expect(result.blackLead).toBeCloseTo(-12.5)
  })

  test('후보 수는 순위대로 정렬된다', async () => {
    const result = await startWith('fake-engine.mjs').analyze({ boardSize: 19, komi: 6.5 })
    expect(result.candidates.map((c) => c.move)).toEqual(['D4', 'Q16'])
    expect(result.candidates[0]!.pv).toEqual(['D4', 'Q4'])
  })

  test('소유권도 흑 기준으로 바꾼다', async () => {
    const result = await startWith('fake-engine.mjs').analyze({
      boardSize: 19, komi: 6.5, moves: [['B', 'D4']], includeOwnership: true, includePolicy: true,
    })
    expect(result.ownership).toEqual([-0.5, 0.5, 0])
    expect(result.policy).toEqual([0.8, -1, 0.2])
  })

  test('동시에 보낸 요청의 응답이 섞이지 않는다', async () => {
    const e = startWith('fake-engine.mjs')
    const [a, b] = await Promise.all([
      e.analyze({ boardSize: 9, komi: 6.5, moves: [['B', 'E5']] }),
      e.analyze({ boardSize: 9, komi: 6.5, moves: [['B', 'E5'], ['W', 'C3']] }),
    ])
    expect(a.currentPlayer).toBe('W')
    expect(b.currentPlayer).toBe('B')
  })

  test('KataGo 오류는 reject', async () => {
    await expect(startWith('fake-engine.mjs').analyze({ boardSize: 9, komi: 6.5, maxVisits: 999 })).rejects.toThrow('KataGo 오류')
  })

  test('실행 중이 아니면 reject', async () => {
    engine = new KataGoEngine()
    expect(engine.isRunning()).toBe(false)
    await expect(engine.analyze({ boardSize: 9, komi: 6.5 })).rejects.toThrow('실행 중이 아닙니다')
  })

  test('종료하면 대기 중인 요청이 reject', async () => {
    const e = startWith('silent-engine.mjs')
    const query = e.analyze({ boardSize: 9, komi: 6.5 })
    await e.stop()
    await expect(query).rejects.toThrow('종료')
    expect(e.isRunning()).toBe(false)
  })
})

describe('요청 취소', () => {
  test('취소하면 reject되고 KataGo에 terminate를 보낸다', async () => {
    const e = startWith('silent-engine.mjs')
    const controller = new AbortController()
    const query = e.analyze({ boardSize: 9, komi: 6.5 }, { signal: controller.signal, priority: 10 })

    await waitFor(() => e.getStderrTail(50).includes('"priority":10'))
    const sent = e.getStderrTail(50).split('\n').find((l) => l.includes('"priority":10'))!
    const id = JSON.parse(sent.slice('recv '.length)).id as string

    controller.abort()
    await expect(query).rejects.toThrow('취소')
    await waitFor(() => e.getStderrTail(50).includes(`"terminateId":"${id}"`))
  })

  test('이미 취소된 요청은 KataGo에 보내지 않는다', async () => {
    const e = startWith('silent-engine.mjs')
    const controller = new AbortController()
    controller.abort()
    await expect(e.analyze({ boardSize: 9, komi: 6.5 }, { signal: controller.signal })).rejects.toThrow('취소')
    await Bun.sleep(100)
    expect(e.getStderrTail(50)).not.toContain('recv')
  })
})
