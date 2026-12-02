import { useTranslation } from 'react-i18next'
import { PALETTE, PALETTE_KEYS, type PaletteKey } from '../core/colors'
import { onRadioGroupKeyDown, radioTabIndex } from './radioGroup'

/**
 * 色票選擇（行程、共享空間、記帳分類卡片共用）；值是色票代碼。
 * 鍵盤：Tab 進到目前選中的色票，方向鍵切換；每個色票都有翻譯過的顏色名稱。
 * 外觀維持 32px 圓點，觸控裝置上用透明的延伸範圍把可點區域放大到 44px。
 */
export function ColorSwatches({ value, onChange, label }: { value?: string; onChange: (key: PaletteKey) => void; label: string }) {
  const { t } = useTranslation()
  return (
    <div className="grid gap-1.5 text-xs font-semibold text-muted">
      <span>{label}</span>
      <div role="radiogroup" aria-label={label} onKeyDown={onRadioGroupKeyDown} className="flex flex-wrap gap-2">
        {PALETTE_KEYS.map((k, i) => {
          const on = value === k
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={radioTabIndex(on, i, PALETTE_KEYS.includes(value as PaletteKey))}
              aria-label={t(`colors.${k}`)}
              title={t(`colors.${k}`)}
              onClick={() => onChange(k)}
              className={`touch-hit grid size-8 place-items-center rounded-full border ${on ? 'border-sage ring-2 ring-sage/30' : 'border-line'}`}
              style={{ background: PALETTE[k].bg }}
            >
              <span aria-hidden className="size-3.5 rounded-full" style={{ background: PALETTE[k].dot }} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
