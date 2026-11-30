import type { ApiError } from '@hansu/shared'

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status })
}

export function error(message: string, status: number): Response {
  const body: ApiError = { error: message }
  return Response.json(body, { status })
}

/** 요청 본문을 JSON 객체로 읽는다. JSON이 아니거나 객체가 아니면 null */
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await req.json()
    return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}

/** 클라이언트가 요청을 끊었을 때 쓰는 상태 코드 (nginx 관례) */
export const CLIENT_CLOSED = 499
