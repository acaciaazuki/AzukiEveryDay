import { useRef } from 'react'

/**
 * Esc 時如果焦點在對話框裡「還展開著的小選單」（圖示下拉、時間選擇面板），只收那個小選單，
 * 不要連整個對話框一起關掉（Radix 在 document 捕獲階段就處理 Esc，元件自己的 stopPropagation 擋不住）。
 */
export function escapeBelongsToInnerPopup(target: EventTarget | null, content: Element | null): boolean {
  if (!(target instanceof Element)) return false
  if (target.closest('[aria-expanded="true"]')) return true
  const inner = target.closest('[role="dialog"]')
  return inner !== null && inner !== content && content?.contains(inner) === true
}

/**
 * 關閉對話框後把焦點還給原本按下的按鈕。
 * 站內的對話框都是「按鈕改 state → 掛上 <Dialog open>」，沒有用 Radix 的 Dialog.Trigger，
 * Radix 預設只會把焦點還給 Trigger，找不到就留在 <body>，鍵盤使用者得從頁首重新 Tab。
 * 這裡在開啟瞬間（焦點還沒移進對話框前）記下當時的焦點，關閉時還回去；元素已經不在畫面上就不處理。
 */
export function useReturnFocus() {
  const returnTo = useRef<HTMLElement | null>(null)
  return {
    onOpenAutoFocus: () => {
      const el = document.activeElement
      returnTo.current = el instanceof HTMLElement && el !== document.body ? el : null
    },
    onCloseAutoFocus: (e: Event) => {
      const el = returnTo.current
      if (!el?.isConnected) return
      e.preventDefault()
      el.focus()
    },
  }
}
