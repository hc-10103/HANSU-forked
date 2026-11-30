import { isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export interface EngineConfig {
  /** 서버 시작 시 KataGo를 자동으로 띄울지 */
  autoStart: boolean
  katagoPath: string
  modelPath: string
  configPath: string
}

/** KataGo 실행 파일·모델·설정은 모노레포 루트의 infra/katago에 둔다 (apps/api 기준 상대 경로) */
export const KATAGO_DIR = '../../infra/katago'

function pathFromEnv(value: string | undefined, fallback: string, baseDir: string): string {
  const path = value || fallback
  return isAbsolute(path) ? path : resolve(baseDir, path)
}

export function engineConfigFromEnv(
  env: Record<string, string | undefined> = process.env,
  baseDir = fileURLToPath(new URL('..', import.meta.url)),
): EngineConfig {
  return {
    autoStart: !['0', 'false'].includes((env.KATAGO_AUTOSTART ?? '1').toLowerCase()),
    katagoPath: pathFromEnv(env.KATAGO_PATH, `${KATAGO_DIR}/katago`, baseDir),
    modelPath: pathFromEnv(env.KATAGO_MODEL, `${KATAGO_DIR}/model.bin.gz`, baseDir),
    configPath: pathFromEnv(env.KATAGO_CONFIG, `${KATAGO_DIR}/analysis.cfg`, baseDir),
  }
}
