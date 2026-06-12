import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { updatePassword } from '../lib/api'
import AuthShell from '../components/AuthShell'

/**
 * Landing page for the password-reset email link. Supabase establishes a
 * temporary recovery session from the URL when the link is opened, so we can
 * call updateUser({ password }) directly here.
 */
export default function ResetPassword() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (pw.length < 6) return setError(t('settings.passwordTooShort'))
    if (pw !== pw2) return setError(t('settings.passwordMismatch'))
    setBusy(true)
    try {
      await updatePassword(pw)
      setDone(true)
      setTimeout(() => navigate('/caisse', { replace: true }), 1500)
    } catch {
      setError(t('caisse.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell>
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold text-center">{t('reset.title')}</h1>
        {done ? (
          <p className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-center font-medium py-3 px-3">
            {t('reset.done')}
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label className="label">{t('settings.newPassword')}</label>
              <input type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
            </div>
            <div>
              <label className="label">{t('settings.confirmPassword')}</label>
              <input type="password" className="input" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
            </div>
            {error && (
              <p className="rounded-xl bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-300 text-sm text-center font-medium py-2 px-3">
                {error}
              </p>
            )}
            <button className="btn-primary w-full" disabled={busy}>{t('reset.submit')}</button>
          </form>
        )}
      </div>
    </AuthShell>
  )
}
