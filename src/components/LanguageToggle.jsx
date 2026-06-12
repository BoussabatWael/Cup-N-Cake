import { useTranslation } from 'react-i18next'

/** FR / ع segmented switch — no English by design. */
export default function LanguageToggle({ className = '' }) {
  const { i18n } = useTranslation()
  const lang = i18n.language

  const btn = (code, label) => (
    <button
      type="button"
      onClick={() => i18n.changeLanguage(code)}
      className={`rounded-lg px-3 py-1.5 text-sm font-bold transition-all ${
        lang === code
          ? 'bg-white text-coffee-900 shadow-soft dark:bg-[#33333a] dark:text-cream'
          : 'text-muted hover:opacity-80'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className={`inline-flex rounded-xl soft p-1 ${className}`}>
      {btn('fr', 'FR')}
      {btn('ar', 'ع')}
    </div>
  )
}
