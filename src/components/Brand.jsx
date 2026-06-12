import { useTranslation } from 'react-i18next'

/** Cup N Cake wordmark with a simple cup glyph (theme-aware via currentColor). */
export default function Brand({ size = 'md' }) {
  const { t } = useTranslation()
  const big = size === 'lg'
  return (
    <div className="flex items-center gap-3 text-coffee-900 dark:text-cream">
      <span
        className={`grid place-items-center rounded-2xl shadow-soft ${big ? 'h-14 w-14' : 'h-11 w-11'}`}
        style={{ backgroundImage: 'linear-gradient(135deg, #b9772f, #945c1f)' }}
      >
        <svg
          width={big ? 30 : 24}
          height={big ? 30 : 24}
          viewBox="0 0 64 64"
          fill="none"
          stroke="#fff"
          aria-hidden="true"
        >
          <path d="M14 26h30v10a13 13 0 0 1-13 13h-4a13 13 0 0 1-13-13V26Z" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M44 29h4a7 7 0 0 1 0 14h-4" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M22 10c-2 3 0 5 0 7M31 9c-2 3 0 5 0 7" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
        </svg>
      </span>
      <div className="leading-tight">
        <div className={`font-extrabold tracking-tight whitespace-nowrap ${big ? 'text-3xl' : 'text-xl'}`}>
          {t('app.name')}
        </div>
        <div className="text-[0.7rem] font-semibold text-accent tracking-[0.12em] uppercase whitespace-nowrap">
          {t('app.tagline')}
        </div>
      </div>
    </div>
  )
}
