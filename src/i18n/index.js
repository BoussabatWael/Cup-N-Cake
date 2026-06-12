import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import fr from './fr.json'
import ar from './ar.json'

const STORAGE_KEY = 'cnc_lang'
export const SUPPORTED_LANGS = ['fr', 'ar']

export function getStoredLang() {
  const saved = localStorage.getItem(STORAGE_KEY)
  return SUPPORTED_LANGS.includes(saved) ? saved : 'fr'
}

/** Keep <html lang/dir> in sync with the active language. */
export function applyDir(lang) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.lang = lang
  document.documentElement.dir = dir
}

i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr },
    ar: { translation: ar },
  },
  lng: getStoredLang(),
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
})

i18n.on('languageChanged', (lang) => {
  localStorage.setItem(STORAGE_KEY, lang)
  applyDir(lang)
})

applyDir(i18n.language)

export default i18n
