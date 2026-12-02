import { useTranslation } from 'react-i18next'
import { usePrivacyPolicy } from '../pages/privacy/policyLoader'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { PrivacyPolicy } from './PrivacyPolicy'

// 由 PrivacyLink 與 /privacy 路由延遲載入；政策全文只下載目前語言（見 policyLoader.ts）
export default function PrivacyDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { t, i18n } = useTranslation()
  const doc = usePrivacyPolicy(i18n.resolvedLanguage ?? 'zh-TW')
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={doc?.title ?? t('privacy.link')} wide>
      <PrivacyPolicy />
      <div className="mt-5 flex justify-end border-t border-line pt-3">
        <Button variant="ghost" onClick={() => onOpenChange(false)}>
          {t('privacy.close')}
        </Button>
      </div>
    </Dialog>
  )
}
