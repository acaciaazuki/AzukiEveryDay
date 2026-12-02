import type { KeyboardEvent } from 'react'

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/**
 * role="radiogroup" 的鍵盤操作（WAI-ARIA 單選群組）：方向鍵移到上一個／下一個並直接選取（頭尾循環），
 * Home／End 跳到第一個／最後一個。放在 radiogroup 容器的 onKeyDown 上。
 */
export function onRadioGroupKeyDown(e: KeyboardEvent<HTMLElement>) {
  const step = STEP[e.key]
  if (step === undefined && e.key !== 'Home' && e.key !== 'End') return
  const radios = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]:not([disabled])')]
  const i = radios.indexOf(e.target as HTMLElement)
  if (i < 0 || radios.length === 0) return
  e.preventDefault()
  const n = e.key === 'Home' ? 0 : e.key === 'End' ? radios.length - 1 : (i + step! + radios.length) % radios.length
  radios[n]!.focus()
  radios[n]!.click()
}

/**
 * 單選群組只有一個按鈕在 Tab 順序裡（已選的那個；都沒選時是第一個），其他用方向鍵切換，
 * 鍵盤使用者不用按好幾次 Tab 才離開色票或語言列。
 */
export const radioTabIndex = (checked: boolean, index: number, anyChecked: boolean) => (checked || (!anyChecked && index === 0) ? 0 : -1)
