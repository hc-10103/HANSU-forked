/** 모든 API의 실패 응답 (HTTP 상태 코드 4xx·5xx와 함께) */
export interface ApiError {
  /** 사용자에게 그대로 보여 줄 수 있는 한국어 메시지 */
  error: string
}
