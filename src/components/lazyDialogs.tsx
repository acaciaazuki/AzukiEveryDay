import { lazy, Suspense, type ReactNode } from 'react'
import { dialogChunks } from '../app/prefetch'

/**
 * 按了才出現的對話框（新增／編輯行程、批次新增、最近刪除、共享空間、記帳）改成用到時才下載，
 * 首頁不用先載入 Radix Dialog、時間選擇器等程式。瀏覽器閒置時會先下載好（見 prefetchPages），
 * 所以通常一按就出現；還沒下載完時什麼都不顯示（不放轉圈圈），避免畫面閃一下。
 */
export const EventDialog = lazy(() => dialogChunks.event().then((m) => ({ default: m.EventDialog })))
export const BatchEventsDialog = lazy(() => dialogChunks.batch().then((m) => ({ default: m.BatchEventsDialog })))
export const TrashDrawer = lazy(() => dialogChunks.trash().then((m) => ({ default: m.TrashDrawer })))
export const CreateSpaceDialog = lazy(() => dialogChunks.spaces().then((m) => ({ default: m.CreateSpaceDialog })))
export const SpaceSettingsDialog = lazy(() => dialogChunks.spaces().then((m) => ({ default: m.SpaceSettingsDialog })))
export const LedgerEntryDialog = lazy(() => dialogChunks.ledger().then((m) => ({ default: m.LedgerEntryDialog })))
export const CategoryManagerDialog = lazy(() => dialogChunks.ledger().then((m) => ({ default: m.CategoryManagerDialog })))
export const CommandPalette = lazy(dialogChunks.commandPalette)

/** 包住延遲載入的對話框：下載期間不顯示任何東西 */
export function LazyMount({ children }: { children: ReactNode }) {
  return <Suspense fallback={null}>{children}</Suspense>
}
