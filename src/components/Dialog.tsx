import * as RD from '@radix-ui/react-dialog'
import { useRef, type ReactNode } from 'react'
import { escapeBelongsToInnerPopup, useReturnFocus } from './dialogA11y'

/**
 * 站內共用對話框（Radix Dialog）：
 * - 開啟時焦點限制在對話框裡（Tab／Shift+Tab 循環），Esc 或點背景關閉＝取消，不會儲存或刪除任何東西
 * - 關閉後焦點回到原本按下的按鈕
 * - 高度用 100dvh（手機網址列、工具列伸縮時跟著調整），扣掉瀏海與底部安全區域；內容超出時在框內捲動，
 *   捲到底不會帶動後面整頁或觸發下拉重新整理
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  children,
  wide = false,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  children: ReactNode
  /** 內容較多的面板（例如授權清單）用較寬的版面 */
  wide?: boolean
}) {
  const contentRef = useRef<HTMLDivElement>(null)
  const returnFocus = useReturnFocus()
  return (
    <RD.Root open={open} onOpenChange={onOpenChange}>
      <RD.Portal>
        <RD.Overlay className="fixed inset-0 z-40 bg-[#26363355] backdrop-blur-[2px]" />
        <RD.Content
          aria-describedby={undefined}
          ref={contentRef}
          data-dialog
          onOpenAutoFocus={returnFocus.onOpenAutoFocus}
          onCloseAutoFocus={returnFocus.onCloseAutoFocus}
          onEscapeKeyDown={(e) => {
            if (escapeBelongsToInnerPopup(e.target, contentRef.current)) e.preventDefault()
          }}
          className={`fixed top-1/2 left-1/2 z-50 max-h-[90vh] supports-[height:1dvh]:max-h-[min(90dvh,calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-24px))] ${wide ? 'w-[min(720px,calc(100vw-32px))]' : 'w-[min(440px,calc(100vw-32px))]'} -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-(--radius-card) bg-paper p-6 shadow-card`}
        >
          <RD.Title className="mb-4 text-lg font-bold">{title}</RD.Title>
          {children}
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  )
}
