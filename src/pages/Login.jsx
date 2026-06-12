import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import AuthShell from '../components/AuthShell'

export default function Login() {
  const { t } = useTranslation()
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error } = await signIn(email.trim(), password)
    setBusy(false)
    if (error) {
      setError(t('login.error'))
      return
    }
    navigate('/caisse', { replace: true })
  }

  return (
    <AuthShell>
      <form onSubmit={handleSubmit} className="space-y-4">
        <h1 className="text-2xl font-extrabold text-center mb-2">{t('login.title')}</h1>

        <div>
          <label className="label" htmlFor="email">{t('login.email')}</label>
          <input
            id="email"
            type="email"
            className="input"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="password">{t('login.password')}</label>
          <input
            id="password"
            type="password"
            className="input"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-300 text-sm font-medium text-center py-2 px-3">
            {error}
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? t('login.signingIn') : t('login.submit')}
        </button>

        <div className="text-center">
          <Link to="/forgot" className="text-accent text-sm font-semibold hover:underline">
            {t('login.forgot')}
          </Link>
        </div>
      </form>
    </AuthShell>
  )
}
