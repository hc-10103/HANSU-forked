// GET /api/health 응답
export interface HealthResponse {
  status: 'ok'
  /** KataGo 엔진이 켜져 있는지. false면 AI 대국·분석을 쓸 수 없다 */
  engine: boolean
}
