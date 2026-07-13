import { createContext, useContext, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSettings } from './SettingsContext'
import { useAuth } from './AuthContext'
import { sha256Hex } from '../lib/crypto'
import { IconLock } from '../components/icons'

const LockContext = createContext(null)

/**
 * Guards the sensitive sections (Commandes du jour, Clôture, Historique,
 * Paramètres) behind an admin code stored in settings.admin_passcode.
 * The unlock state is in-memory only, so it resets on reload and on any
 * login/logout — the waiter always starts locked out.
 */
export function LockProvider({ children }) {
  const { settings, loaded } = useSettings()
  const { session } = useAuth()
  const hasPasscode = !!settings.admin_passcode
  const [unlocked, setUnlocked] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  // Re-lock whenever the signed-in user changes (covers login and logout).
  useEffect(() => {
    setUnlocked(false)
  }, [session?.user?.id])

  async function verify(code) {
    const hash = await sha256Hex(code)
    if (settings.admin_passcode && hash === settings.admin_passcode) {
      setUnlocked(true)
      return true
    }
    return false
  }

  const value = {
    hasPasscode,
    ready: loaded,
    locked: hasPasscode && !unlocked,
    unlocked,
    promptUnlock: () => setModalOpen(true),
    lock: () => setUnlocked(false),
    forceUnlock: () => setUnlocked(true),
    verify,
  }

  return (
    <LockContext.Provider value={value}>
      {children}
      {modalOpen && <UnlockModal onClose={() => setModalOpen(false)} verify={verify} />}
    </LockContext.Provider>
  )
}

function UnlockModal({ onClose, verify }) {
  const { t } = useTranslation()
  const [code, setCode] = useState('')
  const [err, setErr] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    const ok = await verify(code.trim())
    setBusy(false)
    if (ok) onClose()
    else {
      setErr(true)
      setCode('')
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="card p-6 w-full max-w-xs animate-pop-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-col items-center text-center gap-2 mb-4">
          <span className="grid place-items-center h-12 w-12 rounded-2xl soft text-accent">
            <IconLock size={24} />
          </span>
          <h2 className="text-lg font-extrabold">{t('lock.title')}</h2>
          <p className="text-sm text-muted">{t('lock.subtitle')}</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input
            autoFocus
            type="password"
            inputMode="numeric"
            className="input text-center text-xl tracking-[0.3em]"
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              setErr(false)
            }}
            placeholder={t('lock.placeholder')}
          />
          {err && (
            <p className="text-red-600 dark:text-red-400 text-sm text-center font-medium">
              {t('lock.wrong')}
            </p>
          )}
          <button className="btn-primary w-full" disabled={busy || !code}>
            {t('lock.unlockBtn')}
          </button>
          <button type="button" onClick={onClose} className="btn-ghost w-full">
            {t('common.cancel')}
          </button>
        </form>
      </div>
    </div>
  )
}

export function useLock() {
  const ctx = useContext(LockContext)
  if (!ctx) throw new Error('useLock must be used within LockProvider')
  return ctx
}
