/** 응답하지 않는 가짜 엔진. 받은 요청을 stderr에 그대로 찍어 테스트가 확인할 수 있게 한다 */
import { createInterface } from 'node:readline'

createInterface({ input: process.stdin, terminal: false }).on('line', (line) => {
  process.stderr.write(`recv ${line}\n`)
})
