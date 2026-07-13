import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { useLock } from '../contexts/LockContext'
import Brand from './Brand'
import LanguageToggle from './LanguageToggle'
import {
  IconCaisse,
  IconToday,
  IconClosing,
  IconHistory,
  IconSettings,
  IconLogout,
  IconLock,
  IconLockOpen,
} from './icons'

const NAV = [
  { to: '/caisse', key: 'caisse', Icon: IconCaisse },
  { to: '/today', key: 'today', Icon: IconToday },
  { to: '/closing', key: 'closing', Icon: IconClosing },
  { to: '/history', key: 'history', Icon: IconHistory },
  { to: '/settings', key: 'settings', Icon: IconSettings },
]

export default function Layout() {
  const { t } = useTranslation()
  const { signOut } = useAuth()
  const { hasPasscode, unlocked, lock, promptUnlock } = useLock()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-white/80 dark:bg-[#141417]/85 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4">
          {/* Top row: brand + actions */}
          <div className="h-16 flex items-center justify-between gap-3">
            <Brand />
            <div className="flex items-center gap-2">
              <LanguageToggle />
              {hasPasscode && (
                <button
                  onClick={unlocked ? lock : promptUnlock}
                  className={`grid place-items-center h-10 w-10 rounded-xl soft transition hover:opacity-80 ${
                    unlocked ? 'text-accent' : 'text-muted'
                  }`}
                  aria-label={unlocked ? t('lock.lockBtn') : t('lock.unlockBtn')}
                  title={unlocked ? t('lock.lockBtn') : t('lock.unlockBtn')}
                >
                  {unlocked ? <IconLockOpen size={20} /> : <IconLock size={20} />}
                </button>
              )}
              <button
                onClick={handleLogout}
                className="grid place-items-center h-10 w-10 rounded-xl soft text-muted hover:opacity-80 transition"
                aria-label={t('nav.logout')}
                title={t('nav.logout')}
              >
                <IconLogout size={20} />
              </button>
            </div>
          </div>
          {/* Nav row */}
          <nav className="flex gap-1 overflow-x-auto pb-2 -mx-1 px-1 no-scrollbar">
            {NAV.map(({ to, key, Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `nav-pill ${isActive ? 'nav-pill-active' : ''}`}
              >
                <Icon size={18} />
                {t(`nav.${key}`)}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-4">
        <Outlet />
      </main>
    </div>
  )
}
