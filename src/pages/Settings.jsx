import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { useSettings } from '../contexts/SettingsContext'
import { useTheme } from '../contexts/ThemeContext'
import { useToast } from '../contexts/ToastContext'
import { useLock } from '../contexts/LockContext'
import {
  updateSettings,
  updatePassword,
  fetchAllMenu,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../lib/api'
import { CATEGORIES } from '../lib/categories'
import { formatMoney, millimesToDinars, dinarsToMillimes } from '../lib/format'
import { sha256Hex } from '../lib/crypto'
import Switch from '../components/Switch'
import { IconSun, IconMoon, IconPlus, IconTrash, IconLock } from '../components/icons'

export default function Settings() {
  const { notify } = useToast()
  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <AppearanceCard />
      <AccountCard notify={notify} />
      <AdminCodeCard notify={notify} />
      <ReceiptCard notify={notify} />
      <MenuCard notify={notify} />
    </div>
  )
}

/* ---------------- Appearance (theme) ---------------- */
function AppearanceCard() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()

  const opt = (value, Icon, label) => (
    <button
      onClick={() => setTheme(value)}
      className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 font-semibold transition-all ${
        theme === value ? 'bg-white text-coffee-900 shadow-soft dark:bg-[#33333a] dark:text-cream' : 'text-muted'
      }`}
    >
      <Icon size={18} /> {label}
    </button>
  )

  return (
    <section className="card p-5">
      <h2 className="text-lg font-extrabold mb-3">{t('settings.appearance')}</h2>
      <div className="inline-flex w-full max-w-xs rounded-2xl soft p-1">
        {opt('light', IconSun, t('settings.light'))}
        {opt('dark', IconMoon, t('settings.dark'))}
      </div>
    </section>
  )
}

/* ---------------- Account ---------------- */
function AccountCard({ notify }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (pw.length < 6) return notify(t('settings.passwordTooShort'), 'error')
    if (pw !== pw2) return notify(t('settings.passwordMismatch'), 'error')
    setBusy(true)
    try {
      await updatePassword(pw)
      setPw('')
      setPw2('')
      notify(t('settings.passwordChanged'), 'success')
    } catch {
      notify(t('caisse.error'), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card p-5">
      <h2 className="text-lg font-extrabold mb-3">{t('settings.account')}</h2>
      <div className="text-sm text-muted mb-4">
        {t('settings.email')}: <span className="font-semibold text-coffee-900 dark:text-cream">{user?.email}</span>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="label">{t('settings.newPassword')}</label>
          <input type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
        </div>
        <div>
          <label className="label">{t('settings.confirmPassword')}</label>
          <input type="password" className="input" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
        </div>
        <button className="btn-primary" disabled={busy || !pw}>{t('settings.changePassword')}</button>
      </form>
    </section>
  )
}

/* ---------------- Admin section-lock code ---------------- */
function AdminCodeCard({ notify }) {
  const { t } = useTranslation()
  const { settings, refresh } = useSettings()
  const { forceUnlock } = useLock()
  const hasCode = !!settings.admin_passcode
  const [c1, setC1] = useState('')
  const [c2, setC2] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (c1.trim().length < 4) return notify(t('settings.codeTooShort'), 'error')
    if (c1 !== c2) return notify(t('settings.passwordMismatch'), 'error')
    setBusy(true)
    try {
      const hash = await sha256Hex(c1.trim())
      await updateSettings({ admin_passcode: hash })
      await refresh()
      forceUnlock() // keep the admin in, don't lock them out of the page they're on
      setC1('')
      setC2('')
      notify(t('settings.codeUpdated'), 'success')
    } catch {
      notify(t('caisse.error'), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card p-5">
      <h2 className="flex items-center gap-2 text-lg font-extrabold">
        <IconLock size={20} /> {t('settings.adminCode')}
      </h2>
      <p className="text-sm text-muted mt-1 mb-4">{t('settings.adminCodeDesc')}</p>
      {!hasCode && (
        <p className="rounded-xl soft text-muted text-sm px-3 py-2 mb-3">{t('settings.noCodeYet')}</p>
      )}
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="label">{t('settings.newCode')}</label>
          <input type="password" inputMode="numeric" className="input" value={c1} onChange={(e) => setC1(e.target.value)} autoComplete="new-password" />
        </div>
        <div>
          <label className="label">{t('settings.confirmCode')}</label>
          <input type="password" inputMode="numeric" className="input" value={c2} onChange={(e) => setC2(e.target.value)} autoComplete="new-password" />
        </div>
        <button className="btn-primary" disabled={busy || !c1}>
          {hasCode ? t('settings.changeCode') : t('settings.setCode')}
        </button>
      </form>
    </section>
  )
}

/* ---------------- Receipt / shop settings ---------------- */
function ReceiptCard({ notify }) {
  const { t } = useTranslation()
  const { settings, refresh } = useSettings()
  const [form, setForm] = useState(settings)
  const [busy, setBusy] = useState(false)

  useEffect(() => setForm(settings), [settings])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function save() {
    setBusy(true)
    try {
      await updateSettings({
        shop_name: form.shop_name,
        receipt_header: form.receipt_header,
        receipt_footer: form.receipt_footer,
        paper_width: form.paper_width,
        currency: form.currency,
        default_language: form.default_language,
      })
      await refresh()
      notify(t('settings.settingsSaved'), 'success')
    } catch {
      notify(t('caisse.error'), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card p-5 space-y-3">
      <h2 className="text-lg font-extrabold mb-1">{t('settings.receipt')}</h2>
      <div>
        <label className="label">{t('settings.shopName')}</label>
        <input className="input" value={form.shop_name || ''} onChange={set('shop_name')} />
      </div>
      <div>
        <label className="label">{t('settings.receiptHeader')}</label>
        <input className="input" value={form.receipt_header || ''} onChange={set('receipt_header')} />
      </div>
      <div>
        <label className="label">{t('settings.receiptFooter')}</label>
        <input className="input" value={form.receipt_footer || ''} onChange={set('receipt_footer')} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="label">{t('settings.paperWidth')}</label>
          <select className="input" value={form.paper_width} onChange={set('paper_width')}>
            <option value="80mm">80 mm</option>
            <option value="58mm">58 mm</option>
            <option value="a4">A4</option>
          </select>
        </div>
        <div>
          <label className="label">{t('settings.currency')}</label>
          <input className="input" value={form.currency || ''} onChange={set('currency')} />
        </div>
        <div>
          <label className="label">{t('settings.defaultLanguage')}</label>
          <select className="input" value={form.default_language} onChange={set('default_language')}>
            <option value="fr">Français</option>
            <option value="ar">العربية</option>
          </select>
        </div>
      </div>
      <button className="btn-primary" onClick={save} disabled={busy}>{t('settings.saveSettings')}</button>
    </section>
  )
}

/* ---------------- Menu management ---------------- */
function MenuCard({ notify }) {
  const { t, i18n } = useTranslation()
  const { settings } = useSettings()
  const [items, setItems] = useState([])
  const [editing, setEditing] = useState(null) // item id or 'new'
  const [loading, setLoading] = useState(true)

  async function load() {
    setItems(await fetchAllMenu())
    setLoading(false)
  }
  useEffect(() => {
    load()
  }, [])

  async function handleSave(id, form) {
    const name_fr = (form.name_fr || '').trim()
    const name_ar = (form.name_ar || '').trim()
    const price = dinarsToMillimes(form.price)
    // A product must have both names and a positive price.
    if (!name_fr || !name_ar || price <= 0) {
      notify(t('settings.fillNamePrice'), 'error')
      return
    }
    const payload = { category: form.category, name_fr, name_ar, price, active: form.active }
    if (id === 'new') await createMenuItem(payload)
    else await updateMenuItem(id, payload)
    setEditing(null)
    await load()
    notify(t('settings.itemSaved'), 'success')
  }

  async function handleDelete(id) {
    if (!window.confirm(t('settings.confirmDeleteItem'))) return
    const { deleted } = await deleteMenuItem(id)
    setEditing(null)
    await load()
    notify(deleted ? t('settings.itemDeleted') : t('settings.deactivatedInstead'), deleted ? 'success' : 'error')
  }

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-extrabold">{t('settings.menu')}</h2>
        <button className="btn-ghost !py-2 !px-3 !text-sm" onClick={() => setEditing('new')}>
          <IconPlus size={16} /> {t('settings.addItem')}
        </button>
      </div>

      {editing === 'new' && (
        <ItemEditor
          item={{ category: 'chaud', name_fr: '', name_ar: '', price: 0, active: true }}
          onSave={(payload) => handleSave('new', payload)}
          onCancel={() => setEditing(null)}
        />
      )}

      {loading ? (
        <p className="text-muted text-center py-4">{t('common.loading')}</p>
      ) : (
        CATEGORIES.map((cat) => {
          const group = items.filter((i) => i.category === cat.key)
          if (!group.length) return null
          return (
            <div key={cat.key} className="mt-5">
              <div className="text-sm font-bold text-accent mb-1.5">
                {cat.icon} {t(`cat.${cat.key}`)}
              </div>
              <ul className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
                {group.map((item) =>
                  editing === item.id ? (
                    <li key={item.id} className="py-2">
                      <ItemEditor
                        item={item}
                        onSave={(payload) => handleSave(item.id, payload)}
                        onDelete={() => handleDelete(item.id)}
                        onCancel={() => setEditing(null)}
                      />
                    </li>
                  ) : (
                    <li key={item.id} className="py-2.5 flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className={`font-medium ${item.active ? '' : 'text-muted line-through'}`}>
                          {i18n.language === 'ar' ? item.name_ar : item.name_fr}
                        </div>
                        {!item.active && <span className="text-xs text-muted">({t('settings.hidden')})</span>}
                      </div>
                      <div className="font-semibold">{formatMoney(item.price, settings.currency)}</div>
                      <button className="btn-ghost !py-1.5 !px-3 !text-sm" onClick={() => setEditing(item.id)}>
                        {t('settings.edit')}
                      </button>
                    </li>
                  )
                )}
              </ul>
            </div>
          )
        })
      )}
    </section>
  )
}

function ItemEditor({ item, onSave, onDelete, onCancel }) {
  const { t } = useTranslation()
  const [f, setF] = useState({
    category: item.category,
    name_fr: item.name_fr,
    name_ar: item.name_ar,
    price: item.price ? millimesToDinars(item.price) : '', // shown/edited in dinars
    active: item.active,
  })
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))

  return (
    <div className="rounded-xl soft p-3 space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">{t('settings.nameFr')}</label>
          <input className="input !py-2" value={f.name_fr} onChange={set('name_fr')} />
        </div>
        <div>
          <label className="label">{t('settings.nameAr')}</label>
          <input className="input !py-2" dir="rtl" value={f.name_ar} onChange={set('name_ar')} />
        </div>
        <div>
          <label className="label">{t('settings.price')} (DT)</label>
          <input
            type="number"
            step="any"
            min="0"
            inputMode="decimal"
            placeholder="2.5"
            className="input !py-2"
            value={f.price}
            onChange={(e) => setF((p) => ({ ...p, price: e.target.value }))}
          />
        </div>
        <div>
          <label className="label">{t('settings.category')}</label>
          <select className="input !py-2" value={f.category} onChange={set('category')}>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{t(`cat.${c.key}`)}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Switch checked={f.active} onChange={() => setF((p) => ({ ...p, active: !p.active }))} label={t('settings.visible')} />
        <span className="text-sm font-medium">{t('settings.visible')}</span>
      </div>
      <div className="flex items-center gap-2 pt-1">
        <button className="btn-primary !py-2 !px-4" onClick={() => onSave(f)}>{t('common.save')}</button>
        <button className="btn-ghost !py-2 !px-4" onClick={onCancel}>{t('common.cancel')}</button>
        {onDelete && (
          <button className="ms-auto grid place-items-center h-9 w-9 rounded-lg text-red-600 hover:bg-red-500/10" onClick={onDelete} aria-label={t('common.delete')}>
            <IconTrash size={18} />
          </button>
        )}
      </div>
    </div>
  )
}
