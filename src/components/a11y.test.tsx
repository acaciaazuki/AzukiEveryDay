import 'fake-indexeddb/auto'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { PALETTE_KEYS, type PaletteKey } from '../core/colors'
import i18n from '../i18n'
import { CalendarPage } from '../pages/CalendarPage'
import { ColorSwatches } from './ColorSwatches'
import { Dialog } from './Dialog'
import { escapeBelongsToInnerPopup } from './dialogA11y'
import { IconSelect } from './IconSelect'

/** 簡化版可讀名稱：aria-labelledby → aria-label → 文字內容（不含 aria-hidden 的部分）→ title */
function accessibleName(el: Element): string {
  const ids = el.getAttribute('aria-labelledby')
  if (ids)
    return ids
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
      .trim()
  const label = el.getAttribute('aria-label')?.trim()
  if (label) return label
  const clone = el.cloneNode(true) as Element
  clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove())
  return clone.textContent?.trim() || el.getAttribute('title')?.trim() || ''
}

function DialogDemo() {
  const [open, setOpen] = useState(false)
  const [icon, setIcon] = useState<'a' | 'b'>('a')
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        開啟
      </button>
      {open && (
        <Dialog open onOpenChange={setOpen} title="測試對話框">
          <IconSelect
            label="圖示"
            value={icon}
            onChange={setIcon}
            options={[
              { value: 'a', label: '餐廳', icon: 'meal' },
              { value: 'b', label: '咖啡', icon: 'cafe' },
            ]}
          />
          <button type="button">第一個</button>
          <button type="button">最後一個</button>
        </Dialog>
      )}
    </>
  )
}

describe('對話框鍵盤操作', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('zh-TW')
  })

  it('Tab 在對話框裡循環：最後一個再按 Tab 回到第一個，Shift+Tab 反向', async () => {
    render(<DialogDemo />)
    fireEvent.click(screen.getByRole('button', { name: '開啟' }))
    const dialog = await screen.findByRole('dialog', { name: '測試對話框' })
    const tabbables = within(dialog).getAllByRole('combobox').concat(within(dialog).getAllByRole('button'))
    const first = tabbables[0]!
    const last = within(dialog).getByRole('button', { name: '最後一個' })

    act(() => last.focus())
    fireEvent.keyDown(last, { key: 'Tab' })
    expect(document.activeElement).toBe(first)

    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(last)
  })

  it('Esc 關閉對話框（等同取消），焦點回到原本的按鈕', async () => {
    render(<DialogDemo />)
    const trigger = screen.getByRole('button', { name: '開啟' })
    act(() => trigger.focus())
    fireEvent.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: '測試對話框' })
    fireEvent.keyDown(dialog, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  it('對話框裡的欄位有 autoFocus 時，關閉後焦點仍回到原本的按鈕', async () => {
    function AutoFocusDemo() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            新增
          </button>
          {open && (
            <Dialog open onOpenChange={setOpen} title="有自動聚焦欄位">
              <label>
                標題
                <input autoFocus />
              </label>
            </Dialog>
          )}
        </>
      )
    }
    render(<AutoFocusDemo />)
    const trigger = screen.getByRole('button', { name: '新增' })
    act(() => trigger.focus())
    fireEvent.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: '有自動聚焦欄位' })
    expect(document.activeElement).toBe(within(dialog).getByRole('textbox', { name: '標題' }))
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  it('下拉選單展開時按 Esc 只收選單，對話框保持開著', async () => {
    render(<DialogDemo />)
    fireEvent.click(screen.getByRole('button', { name: '開啟' }))
    const dialog = await screen.findByRole('dialog', { name: '測試對話框' })
    const box = within(dialog).getByRole('combobox', { name: '圖示' })
    act(() => box.focus())
    fireEvent.keyDown(box, { key: 'ArrowDown' })
    expect(box).toHaveAttribute('aria-expanded', 'true')

    fireEvent.keyDown(box, { key: 'Escape' })
    expect(box).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('dialog', { name: '測試對話框' })).toBeInTheDocument()

    // 選單收起後再按一次 Esc 才關閉對話框
    fireEvent.keyDown(box, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('escapeBelongsToInnerPopup：展開中的控制項或巢狀面板才攔下 Esc', () => {
    document.body.innerHTML = `
      <div role="dialog" id="outer">
        <button id="plain">一般按鈕</button>
        <button id="open" aria-expanded="true">展開中</button>
        <div role="dialog" id="inner"><button id="innerBtn">小時</button></div>
      </div>`
    const outer = document.getElementById('outer')
    expect(escapeBelongsToInnerPopup(document.getElementById('plain'), outer)).toBe(false)
    expect(escapeBelongsToInnerPopup(document.getElementById('open'), outer)).toBe(true)
    expect(escapeBelongsToInnerPopup(document.getElementById('innerBtn'), outer)).toBe(true)
    expect(escapeBelongsToInnerPopup(null, outer)).toBe(false)
    document.body.innerHTML = ''
  })
})

describe('行事曆頁的按鈕與延遲載入的對話框', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('zh-TW')
  })

  it('每個按鈕都有可讀名稱（純圖示按鈕靠 aria-label）', () => {
    render(<CalendarPage />)
    for (const b of screen.getAllByRole('button')) expect(accessibleName(b), b.outerHTML).not.toBe('')
    expect(screen.getByRole('button', { name: '往前' })).toBeInTheDocument()
  })

  it('「最近刪除」：標示會開對話框；延遲載入後打開，Esc 關閉後焦點回到按鈕', async () => {
    render(<CalendarPage />)
    const trigger = screen.getByRole('button', { name: '最近刪除' })
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    act(() => trigger.focus())
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const dialog = await screen.findByRole('dialog', { name: '最近刪除' })
    fireEvent.keyDown(dialog, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
})

function Swatches({ initial }: { initial?: PaletteKey }) {
  const [v, setV] = useState<PaletteKey | undefined>(initial)
  return <ColorSwatches label="顏色" value={v} onChange={setV} />
}

describe('色票', () => {
  it('每個色票都是 radio，名稱跟著語言翻譯，並標示選中狀態', async () => {
    await i18n.changeLanguage('zh-TW')
    render(<Swatches initial="sky" />)
    const group = screen.getByRole('radiogroup', { name: '顏色' })
    const radios = within(group).getAllByRole('radio')
    expect(radios).toHaveLength(PALETTE_KEYS.length)
    expect(radios.map((r) => accessibleName(r))).toEqual(PALETTE_KEYS.map((k) => i18n.t(`colors.${k}`)))
    expect(within(group).getByRole('radio', { name: '天空藍' })).toHaveAttribute('aria-checked', 'true')
    expect(within(group).getByRole('radio', { name: '鼠尾草綠' })).toHaveAttribute('aria-checked', 'false')
  })

  it('只有選中的色票在 Tab 順序裡，方向鍵切換並選取（頭尾循環）', async () => {
    await i18n.changeLanguage('zh-TW')
    render(<Swatches initial="sage" />)
    const radios = screen.getAllByRole('radio')
    expect(radios.filter((r) => r.tabIndex === 0)).toEqual([radios[0]])

    act(() => radios[0]!.focus())
    fireEvent.keyDown(radios[0]!, { key: 'ArrowRight' })
    expect(radios[1]).toHaveAttribute('aria-checked', 'true')
    expect(document.activeElement).toBe(radios[1])

    fireEvent.keyDown(radios[1]!, { key: 'End' })
    expect(radios.at(-1)).toHaveAttribute('aria-checked', 'true')
    fireEvent.keyDown(radios.at(-1)!, { key: 'ArrowRight' })
    expect(radios[0]).toHaveAttribute('aria-checked', 'true')
    fireEvent.keyDown(radios[0]!, { key: 'ArrowLeft' })
    expect(radios.at(-1)).toHaveAttribute('aria-checked', 'true')
  })

  it('換成英文時色票名稱也跟著換', async () => {
    await i18n.changeLanguage('en')
    render(<Swatches />)
    const radios = screen.getAllByRole('radio')
    expect(radios.map((r) => accessibleName(r))).toEqual(PALETTE_KEYS.map((k) => i18n.t(`colors.${k}`)))
    expect(radios.map((r) => accessibleName(r))).not.toContain('天空藍')
    // 都沒選時，第一個色票可以用 Tab 進入
    expect(radios.filter((r) => r.tabIndex === 0)).toEqual([radios[0]])
    await i18n.changeLanguage('zh-TW')
  })
})
