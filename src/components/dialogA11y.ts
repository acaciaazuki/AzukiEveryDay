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

// 最後一個獲得焦點、且不在對話框裡的元素（通常就是按下去開啟對話框的按鈕）。
// 對話框裡的欄位常有 autoFocus，會在 Radix 記錄「開啟前的焦點」之前就把焦點搶走，所以另外追蹤。
let lastFocusOutsideDialog: HTMLElement | null = null
if (typeof document !== 'undefined') {
  document.addEventListener(
    'focusin',
    (e) => {
      const t = e.target
      if (t instanceof HTMLElement && !t.closest('[role="dialog"]')) lastFocusOutsideDialog = t
    },
    true,
  )
}

/**
 * 關閉對話框後把焦點還給原本按下的按鈕（放在 Radix Content 的 onCloseAutoFocus）。
 * 站內的對話框都是「按鈕改 state → 掛上 <Dialog open>」，沒有用 Radix 的 Dialog.Trigger，
 * Radix 預設只會把焦點還給 Trigger，找不到就留在 <body>，鍵盤使用者得從頁首重新 Tab。
 * 對話框開著時焦點被限制在裡面，所以「對話框外最後獲得焦點的元素」就是開啟前的那個按鈕；
 * 元素已經不在畫面上就交給 Radix 預設處理。
 */
export function returnFocusOnClose(e: Event) {
  const el = lastFocusOutsideDialog
  if (!el?.isConnected) return
  e.preventDefault()
  el.focus()
}
