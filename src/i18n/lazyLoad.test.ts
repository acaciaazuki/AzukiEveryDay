import { describe, expect, it } from 'vitest'
import i18n, { i18nReady } from '.'
import { peekPrivacyPolicy, preloadPrivacyPolicy } from '../pages/privacy/policyLoader'
import ja from './locales/ja.json'

describe('語言包與隱私權政策按需載入', () => {
  it('一開始只有繁體中文；切換語言時才下載該語言，翻譯立即可用', async () => {
    await i18nReady
    await i18n.changeLanguage('zh-TW')
    expect(i18n.hasResourceBundle('zh-TW', 'translation')).toBe(true)
    // 繁中以外只有「偵測到的瀏覽器語言」可能已經下載（測試環境是 en-US），其餘都還沒載入
    const others = ['ja', 'ko', 'fr', 'de']
    for (const lng of others) expect(i18n.hasResourceBundle(lng, 'translation'), lng).toBe(false)

    await i18n.changeLanguage('ja')
    expect(i18n.hasResourceBundle('ja', 'translation')).toBe(true)
    expect(i18n.t('nav.calendar')).toBe(ja.nav.calendar)
    // 只下載用到的語言，其他語言仍未載入
    for (const lng of ['ko', 'fr', 'de']) expect(i18n.hasResourceBundle(lng, 'translation'), lng).toBe(false)

    await i18n.changeLanguage('zh-TW')
    expect(document.documentElement.getAttribute('lang')).toBe('zh-TW')
  })

  it('隱私權政策只下載目前語言的全文；韓文介面載入英文版並附說明', async () => {
    expect(peekPrivacyPolicy('ja')).toBeNull()
    expect(peekPrivacyPolicy('en')).toBeNull()

    await preloadPrivacyPolicy('ja')
    expect(peekPrivacyPolicy('ja')?.title).toBe('プライバシーポリシー')
    expect(peekPrivacyPolicy('en')).toBeNull()

    await preloadPrivacyPolicy('ko')
    const ko = peekPrivacyPolicy('ko')
    expect(ko?.locale).toBe('en')
    expect(ko?.fallbackNotice).toMatch(/officially provided/)
    expect(peekPrivacyPolicy('zh-TW')).toBeNull()
  })
})
