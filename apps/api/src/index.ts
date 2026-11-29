import { handleRequest } from './app'

const port = Number(process.env.PORT ?? 3001)

const server = Bun.serve({ port, fetch: handleRequest })

console.log(`API 서버 실행 중: http://localhost:${server.port}`)
