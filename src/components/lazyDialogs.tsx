import { useEffect, useState, type ComponentType } from 'react'

/**
 * 按了才出現的對話框（新增／編輯行程、批次新增、最近刪除、共享空間、記帳）與 ⌘K 搜尋面板改成用到時才下載，
 * 首頁不用先載入 Radix Dialog、cmdk、時間選擇器等程式。瀏覽器閒置時會先下載好（見 app/prefetch.ts）。
 *
 * 不用 React.lazy + Suspense：React 19 會把 Suspense 內容的顯示延後到最多 300ms 再一起出現，
 * 就算程式早就下載好，按下去也要等一下。這裡改成：
 * - 已經下載好 → 直接畫出來，跟沒拆檔時一樣快
 * - 還沒下載好 → 先什麼都不顯示（不放轉圈圈，避免閃一下），下載完立刻出現
 */
export function preloadable<P extends object>(load: () => Promise<ComponentType<P>>) {
  let loaded: ComponentType<P> | null = null
  let pending: Promise<ComponentType<P>> | null = null
  const preload = () =>
    (pending ??= load().then(
      (c) => (loaded = c),
      (e: unknown) => {
        pending = null
        throw e
      },
    ))
  function Preloadable(props: P) {
    // 元件存在 state 裡，下載完成時才會重新畫（不能只讀模組變數：React Compiler 會把結果記住）
    const [Comp, setComp] = useState<ComponentType<P> | null>(() => loaded)
    useEffect(() => {
      if (Comp) return
      let alive = true
      preload().then(
        (c) => alive && setComp(() => c),
        (e: unknown) => console.error('對話框程式下載失敗', e),
      )
      return () => {
        alive = false
      }
    }, [Comp])
    return Comp ? <Comp {...props} /> : null
  }
  return Object.assign(Preloadable, { preload })
}

export const EventDialog = preloadable(() => import('./EventDialog').then((m) => m.EventDialog))
export const BatchEventsDialog = preloadable(() => import('./BatchEventsDialog').then((m) => m.BatchEventsDialog))
export const TrashDrawer = preloadable(() => import('./TrashDrawer').then((m) => m.TrashDrawer))
export const CreateSpaceDialog = preloadable(() => import('./SpaceDialogs').then((m) => m.CreateSpaceDialog))
export const SpaceSettingsDialog = preloadable(() => import('./SpaceDialogs').then((m) => m.SpaceSettingsDialog))
export const LedgerEntryDialog = preloadable(() => import('./LedgerDialogs').then((m) => m.LedgerEntryDialog))
export const CategoryManagerDialog = preloadable(() => import('./LedgerDialogs').then((m) => m.CategoryManagerDialog))
export const CommandPalette = preloadable(() => import('./CommandPalette').then((m) => m.default))

/** 閒置時先下載的對話框，常用的在前 */
export const DIALOG_PRELOADS = [EventDialog.preload, CommandPalette.preload, LedgerEntryDialog.preload, CategoryManagerDialog.preload, TrashDrawer.preload, BatchEventsDialog.preload, CreateSpaceDialog.preload, SpaceSettingsDialog.preload]
