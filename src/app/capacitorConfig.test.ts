import { describe, expect, it } from 'vitest'
import config from '../../capacitor.config'

describe('iOS App（Capacitor）設定', () => {
  it('Bundle ID 為 app.azukieveryday，不會跟舊版 ACACIA（app.acaciaeveryday）衝突', () => {
    expect(config.appId).toBe('app.azukieveryday')
    expect(config.webDir).toBe('dist')
  })
})
