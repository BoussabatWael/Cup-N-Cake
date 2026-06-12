import { Navigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'
import Brand from './Brand'

function ConfigNeeded() {
  const { t } = useTranslation()
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
      <Brand size="lg" />
      <div className="card p-6 mt-8 max-w-md">
        <h1 className="text-xl font-bold mb-2">{t('config.title')}</h1>
        <p className="text-muted">{t('config.body')}</p>
      </div>
    </div>
  )
}

export default function RequireAuth({ children }) {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (!isSupabaseConfigured) return <ConfigNeeded />

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted">
        …
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
