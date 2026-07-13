import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { useAuth } from './AuthContext'
import i18n from '../i18n'

const SettingsContext = createContext(null)

const DEFAULTS = {
  shop_name: 'Cup N Cake',
  receipt_header: 'Cup N Cake — Café & Gourmandise',
  receipt_footer: 'Merci & à bientôt !',
  paper_width: '80mm',
  currency: 'DT',
  default_language: 'fr',
}

export function SettingsProvider({ children }) {
  const { session } = useAuth()
  const [settings, setSettings] = useState(DEFAULTS)
  const [loaded, setLoaded] = useState(false) // true once the real row is fetched with a session

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return
    const { data } = await supabase.from('settings').select('*').eq('id', 1).single()
    if (data) {
      setSettings(data)
      setLoaded(true)
      // Apply the shop's default language only if the user hasn't picked one.
      if (!localStorage.getItem('cnc_lang') && data.default_language) {
        i18n.changeLanguage(data.default_language)
      }
    }
  }, [])

  // (Re)load settings whenever the signed-in user changes. Row-level security
  // blocks the read while logged out, so this must run *after* login — not just
  // once at mount — otherwise the passcode never loads until a full refresh.
  useEffect(() => {
    if (!session) {
      setSettings(DEFAULTS)
      setLoaded(false)
      return
    }
    refresh()
  }, [session?.user?.id, refresh])

  return (
    <SettingsContext.Provider value={{ settings, loaded, refresh }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
