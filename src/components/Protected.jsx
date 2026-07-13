import { useTranslation } from 'react-i18next'
import { useLock } from '../contexts/LockContext'
import { IconLock } from './icons'

/** Wraps a route element; shows a lock gate unless the admin code is entered. */
export default function Protected({ children }) {
  const { t } = useTranslation()
  const { locked, promptUnlock } = useLock()

  if (!locked) return children

  return (
    <div className="grid place-items-center py-16">
      <div className="card p-10 max-w-sm text-center">
        <span className="grid place-items-center h-16 w-16 rounded-2xl soft text-accent mx-auto mb-4">
          <IconLock size={30} />
        </span>
        <h1 className="text-xl font-extrabold mb-1">{t('lock.title')}</h1>
        <p className="text-muted mb-5">{t('lock.subtitle')}</p>
        <button className="btn-primary w-full" onClick={promptUnlock}>
          {t('lock.unlockBtn')}
        </button>
      </div>
    </div>
  )
}
