import i18n from '../i18n'
import { preloadPrivacyPolicy } from '../pages/privacy/policyLoader'

/** 各頁面的程式（點進去才下載）；閒置時也會先下載好，之後切換頁面不用等（見 prefetchPages） */
export const pages = {
  ledger: () => import('../pages/LedgerPage').then((m) => m.LedgerPage),
  settings: () => import('../pages/SettingsPage').then((m) => m.SettingsPage),
  // /privacy：頁面與目前語言的政策全文一起下載，面板出現時內容已經在
  privacy: () => Promise.all([import('../pages/PrivacyPage'), preloadPrivacyPolicy(i18n.resolvedLanguage ?? 'zh-TW')]).then(([m]) => m.PrivacyPage),
}

/** 按了才出現的對話框與 ⌘K 搜尋面板（components/lazyDialogs.tsx 使用） */
export const dialogChunks = {
  event: () => import('../components/EventDialog'),
  batch: () => import('../components/BatchEventsDialog'),
  trash: () => import('../components/TrashDrawer'),
  spaces: () => import('../components/SpaceDialogs'),
  ledger: () => import('../components/LedgerDialogs'),
  commandPalette: () => import('../components/CommandPalette'),
}

/** 閒置時先下載的順序：常用頁面在前，其次是常開的對話框與搜尋面板 */
const IDLE_QUEUE: (() => Promise<unknown>)[] = [pages.ledger, pages.settings, dialogChunks.event, dialogChunks.commandPalette, dialogChunks.ledger, dialogChunks.trash, dialogChunks.batch, dialogChunks.spaces]

let prefetched = false
/**
 * 瀏覽器閒置時依序先下載各頁面與對話框的程式（不顯示），之後點進去就不用等下載。
 * 網路很慢（省流量模式、2G）時不預先下載。
 */
export function prefetchPages() {
  if (prefetched) return
  prefetched = true
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (conn?.saveData || /2g/.test(conn?.effectiveType ?? '')) return
  const idle = (fn: () => void) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 5000 }) : setTimeout(fn, 1500))
  const queue = [...IDLE_QUEUE]
  const next = () => {
    const load = queue.shift()
    if (!load) return
    void load()
      .catch(() => {})
      .finally(() => idle(next))
  }
  idle(next)
}
