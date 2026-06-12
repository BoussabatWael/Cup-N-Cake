import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import AuthShell from '../components/AuthShell'

export default function ForgotPassword() {
  const { t } = useTranslation()
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    await resetPassword(email.trim())
    setBusy(false)
    setSent(true)
  }

  return (
    <AuthShell>
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold text-center">{t('forgot.title')}</h1>

        {sent ? (
          <p className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-center font-medium py-3 px-3">
            {t('forgot.sent')}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-muted text-center">{t('forgot.intro')}</p>
            <div>
              <label className="label" htmlFor="email">{t('login.email')}</label>
              <input
                id="email"
                type="email"
                className="input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {t('forgot.submit')}
            </button>
          </form>
        )}

        <div className="text-center">
          <Link to="/login" className="text-accent text-sm font-semibold hover:underline">
            {t('forgot.backToLogin')}
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}
