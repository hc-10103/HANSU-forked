import { describe, expect, test } from 'bun:test'
import { handleRequest } from '../src/app'

describe('GET /api/health', () => {
  test('status ok를 돌려준다', async () => {
    const res = handleRequest(new Request('http://localhost/api/health'))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
  })

  test('없는 경로는 404', () => {
    const res = handleRequest(new Request('http://localhost/api/nope'))
    expect(res.status).toBe(404)
  })
})
