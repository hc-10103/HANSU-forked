import { isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export interface EngineConfig {
  autoStart: boolean
  katagoPath: string
  modelPath: string
  configPath: string
}

/** apps/api 기준 상대 경로 */
export const KATAGO_DIR = '../../infra/katago'

function pathFromEnv(value: string | undefined, fallback: string, baseDir: string): string {
  const path = value || fallback
  return isAbsolute(path) ? path : resolve(baseDir, path)
}

export interface VisitConfig {
  analyze?: number
  count?: number
}

function visitsFromValue(value: string | undefined): number | undefined {
  if (!value || !/^\d+$/.test(value)) return undefined
  const visits = Number(value)
  return Number.isSafeInteger(visits) && visits > 0 ? visits : undefined
}

export function visitConfigFromEnv(env: Record<string, string | undefined> = process.env): VisitConfig {
  return {
    analyze: visitsFromValue(env.ANALYZE_VISITS),
    count: visitsFromValue(env.COUNT_VISITS),
  }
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
