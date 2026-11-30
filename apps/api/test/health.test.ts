import { describe, expect, test } from 'bun:test'
import { handleRequest } from '../src/app'

const deps = (running: boolean) => ({ engine: { isRunning: () => running } })

describe('GET /api/health', () => {
  test('엔진이 켜져 있으면 engine: true', async () => {
    const res = handleRequest(new Request('http://localhost/api/health'), deps(true))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok', engine: true })
  })

  test('엔진이 꺼져 있으면 engine: false', async () => {
    const res = handleRequest(new Request('http://localhost/api/health'), deps(false))
    expect(await res.json()).toEqual({ status: 'ok', engine: false })
  })

  test('없는 경로는 404', () => {
    const res = handleRequest(new Request('http://localhost/api/nope'), deps(true))
    expect(res.status).toBe(404)
  })
})
