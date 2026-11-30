import { describe, expect, test } from 'bun:test'
import { engineConfigFromEnv } from '../src/config'

describe('engineConfigFromEnv', () => {
  test('기본값은 infra/katago', () => {
    const config = engineConfigFromEnv({}, '/repo/apps/api')
    expect(config).toEqual({
      autoStart: true,
      katagoPath: '/repo/infra/katago/katago',
      modelPath: '/repo/infra/katago/model.bin.gz',
      configPath: '/repo/infra/katago/analysis.cfg',
    })
  })

  test('환경 변수로 바꿀 수 있고, 상대 경로는 apps/api 기준', () => {
    const config = engineConfigFromEnv({ KATAGO_PATH: 'bin/katago', KATAGO_MODEL: '/models/m.bin.gz', KATAGO_CONFIG: 'cfg/a.cfg' }, '/srv/api')
    expect(config.katagoPath).toBe('/srv/api/bin/katago')
    expect(config.modelPath).toBe('/models/m.bin.gz')
    expect(config.configPath).toBe('/srv/api/cfg/a.cfg')
  })

  test('KATAGO_AUTOSTART=0 / false면 자동 시작 끔', () => {
    for (const v of ['0', 'false', 'FALSE']) {
      expect(engineConfigFromEnv({ KATAGO_AUTOSTART: v }, '/srv/api').autoStart).toBe(false)
    }
  })
})
