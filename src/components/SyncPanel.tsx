import { useTranslation } from 'react-i18next'
import { isNativeApp } from '../adapters/kv'
import { formatStamp } from '../core/time'
import { useSyncStore } from '../store/useSyncStore'
import { Icon } from './AcaciaIcons'
import { Button } from './Button'

/** Google 登入同步狀態（側邊欄與設定頁共用）；iOS App 隱藏 Google 登入，改顯示本機儲存說明 */
export function SyncPanel({ compact = false }: { compact?: boolean }) {
  const { t, i18n } = useTranslation()
  const status = useSyncStore((s) => s.status)
  const profile = useSyncStore((s) => s.profile)
  const lastSyncedAt = useSyncStore((s) => s.lastSyncedAt)

  if (isNativeApp())
    return (
      <div className="grid gap-1 text-xs">
        <p className="font-bold">{t('sync.nativeStatus')}</p>
        {!compact && <p className="leading-relaxed text-muted">{t('sync.nativeNotice')}</p>}
      </div>
    )

  const signedIn = status !== 'signedOut' && status !== 'connecting' && profile
  const statusText =
    status === 'syncing'
      ? t('sync.syncing')
      : status === 'synced' && lastSyncedAt
        ? t('sync.synced', { time: formatStamp(lastSyncedAt, i18n.resolvedLanguage) })
        : status === 'error'
          ? t('sync.error')
          : status === 'connecting'
            ? t('sync.connecting')
            : status === 'needsPermission'
              ? t('sync.needsPermission')
              : status === 'account_mismatch'
                ? t('sync.mismatch')
                : t('sync.localOnly')

  return (
    <div className="grid gap-2 text-xs">
      <div className="flex items-center gap-2">
        {profile?.picture ? <img src={profile.picture} alt="" className="size-7 rounded-full" referrerPolicy="no-referrer" /> : <Icon name="user" className="size-7 text-sage" />}
        <div className="min-w-0">
          <p className="truncate font-bold">{signedIn ? (profile?.name ?? t('sync.user')) : t('sync.guest')}</p>
          <p role="status" className="truncate text-muted">
            {statusText}
          </p>
        </div>
      </div>
      {status === 'account_mismatch' && (
        <div className="grid gap-2 rounded-(--radius-control) bg-[#fff4f1] p-2.5 leading-relaxed text-[#8a3a2b]">
          <p>{t('sync.mismatchHelp')}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" onClick={() => void useSyncStore.getState().confirmSwitchAccountAndResetLocal()}>
              {t('sync.mismatchConfirm')}
            </Button>
            <Button variant="ghost" onClick={() => void useSyncStore.getState().signOut()}>
              {t('sync.signOut')}
            </Button>
          </div>
        </div>
      )}
      {status === 'needsPermission' && (
        <>
          {!compact && <p className="leading-relaxed text-muted">{t('sync.needsPermissionHelp')}</p>}
          <Button onClick={() => void useSyncStore.getState().reauthorize()}>{t('sync.grantPermission')}</Button>
        </>
      )}
      {status === 'error' && (
        <Button variant="ghost" onClick={() => void useSyncStore.getState().syncNow()}>
          {t('sync.retry')}
        </Button>
      )}
      {!signedIn && status !== 'needsPermission' && (
        <Button disabled={status === 'connecting'} onClick={() => void useSyncStore.getState().signIn()}>
          {t('sync.signIn')}
        </Button>
      )}
      {signedIn && status !== 'account_mismatch' && !compact && (
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" disabled={status === 'syncing'} onClick={() => void useSyncStore.getState().syncNow()}>
            {t('sync.now')}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (window.confirm(t('sync.signOutConfirm'))) void useSyncStore.getState().signOut()
            }}
          >
            {t('sync.signOut')}
          </Button>
        </div>
      )}
      {!compact && <p className="leading-relaxed text-muted">{t('sync.help')}</p>}
    </div>
  )
}
