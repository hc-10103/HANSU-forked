import { describe, expect, test } from 'bun:test'
import { handleRequest } from '../src/app'
import { fakeEngine } from './helpers'

describe('GET /api/health', () => {
  test('엔진이 켜져 있으면 engine: true', async () => {
    const res = await handleRequest(new Request('http://localhost/api/health'), fakeEngine({}, true))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok', engine: true })
  })

  test('엔진이 꺼져 있으면 engine: false', async () => {
    const res = await handleRequest(new Request('http://localhost/api/health'), fakeEngine({}, false))
    expect(await res.json()).toEqual({ status: 'ok', engine: false })
  })

  test('없는 경로는 404', async () => {
    const res = await handleRequest(new Request('http://localhost/api/nope'), fakeEngine())
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: '없는 경로입니다' })
  })
})
