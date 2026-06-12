import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { useSettings } from '../contexts/SettingsContext'
import { usePrint } from '../contexts/PrintContext'
import { useToast } from '../contexts/ToastContext'
import { fetchMenu, saveOrder, markPrinted } from '../lib/api'
import { CATEGORIES, itemName } from '../lib/categories'
import { formatMoney } from '../lib/format'
import Switch from '../components/Switch'
import { IconPrinter } from '../components/icons'

export default function Caisse() {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const { settings } = useSettings()
  const { printReceipt } = usePrint()
  const { notify } = useToast()
  const lang = i18n.language
  const currency = settings.currency

  const [menu, setMenu] = useState([])
  const [filter, setFilter] = useState('all')
  const [cart, setCart] = useState([]) // [{ menu_item_id, name_fr, name_ar, unit_price, qty }]
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [printOn, setPrintOn] = useState(() => localStorage.getItem('cnc_print') !== 'off')

  function togglePrint() {
    setPrintOn((on) => {
      localStorage.setItem('cnc_print', on ? 'off' : 'on')
      return !on
    })
  }

  useEffect(() => {
    fetchMenu()
      .then(setMenu)
      .catch(() => notify(t('caisse.error'), 'error'))
      .finally(() => setLoading(false))
  }, [t, notify])

  const visible = useMemo(
    () => (filter === 'all' ? menu : menu.filter((m) => m.category === filter)),
    [menu, filter]
  )

  const total = cart.reduce((s, l) => s + l.unit_price * l.qty, 0)
  const count = cart.reduce((s, l) => s + l.qty, 0)

  function addItem(item) {
    setCart((prev) => {
      const i = prev.findIndex((l) => l.menu_item_id === item.id)
      if (i >= 0) {
        const next = [...prev]
        next[i] = { ...next[i], qty: next[i].qty + 1 }
        return next
      }
      return [
        ...prev,
        {
          menu_item_id: item.id,
          name_fr: item.name_fr,
          name_ar: item.name_ar,
          unit_price: item.price,
          qty: 1,
        },
      ]
    })
  }

  function changeQty(id, delta) {
    setCart((prev) =>
      prev
        .map((l) => (l.menu_item_id === id ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0)
    )
  }

  async function validate() {
    if (!cart.length || busy) return
    setBusy(true)
    try {
      const order = await saveOrder(cart, user?.id)
      if (printOn) {
        printReceipt({
          header: settings.receipt_header,
          footer: settings.receipt_footer,
          paperWidth: settings.paper_width,
          currency,
          createdAt: order.created_at,
          items: cart.map((l) => ({
            name: lang === 'ar' ? l.name_ar : l.name_fr,
            qty: l.qty,
            unit_price: l.unit_price,
            line_total: l.unit_price * l.qty,
          })),
          total,
        })
        markPrinted(order.id)
      }
      setCart([])
      notify(t('caisse.saved'), 'success')
    } catch {
      notify(t('caisse.error'), 'error')
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return <div className="text-center text-muted py-16">{t('common.loading')}</div>
  }

  const ticket = (
    <Ticket
      cart={cart}
      lang={lang}
      currency={currency}
      total={total}
      busy={busy}
      printOn={printOn}
      onTogglePrint={togglePrint}
      onQty={changeQty}
      onClear={() => setCart([])}
      onValidate={validate}
    />
  )

  return (
    <div className="grid lg:grid-cols-3 gap-5 pb-28 lg:pb-0">
      {/* Menu */}
      <div className="lg:col-span-2 space-y-4">
        {/* Category filter chips */}
        <div className="flex flex-wrap items-center gap-2">
          <button className={`chip ${filter === 'all' ? 'chip-active' : ''}`} onClick={() => setFilter('all')}>
            {t('caisse.all')}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              className={`chip ${filter === c.key ? 'chip-active' : ''}`}
              onClick={() => setFilter(c.key)}
            >
              {c.icon} {t(`cat.${c.key}`)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {visible.map((item) => (
            <button
              key={item.id}
              onClick={() => addItem(item)}
              className="card p-4 text-start transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lifted active:scale-[0.97] focus:outline-none focus:ring-4 focus:ring-accent/20"
            >
              <div className="font-semibold leading-tight min-h-[2.6em]">{itemName(item, lang)}</div>
              <div className="mt-2 text-accent font-extrabold text-lg">
                {formatMoney(item.price, currency)}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Ticket — desktop side panel */}
      <div className="hidden lg:block">
        <div className="card p-5 sticky top-36">{ticket}</div>
      </div>

      {/* Ticket — mobile inline */}
      <div className="lg:hidden card p-5">{ticket}</div>

      {/* Mobile sticky validate bar */}
      {count > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 p-3 surface border-t border-line backdrop-blur">
          <button onClick={validate} disabled={busy} className="btn-primary w-full">
            <span>{busy ? t('caisse.saving') : t('caisse.validate')}</span>
            <span className="ms-auto font-extrabold">{formatMoney(total, currency)}</span>
          </button>
        </div>
      )}
    </div>
  )
}

function Ticket({ cart, lang, currency, total, busy, printOn, onTogglePrint, onQty, onClear, onValidate }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-extrabold">{t('caisse.ticket')}</h2>
        {cart.length > 0 && (
          <button onClick={onClear} className="text-sm text-muted hover:opacity-70 font-medium">
            {t('caisse.clear')}
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <p className="text-muted text-sm py-8 text-center">{t('caisse.empty')}</p>
      ) : (
        <ul className="space-y-2.5 mb-4">
          {cart.map((l) => (
            <li key={l.menu_item_id} className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{lang === 'ar' ? l.name_ar : l.name_fr}</div>
                <div className="text-xs text-muted">{formatMoney(l.unit_price, currency)}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <QtyBtn onClick={() => onQty(l.menu_item_id, -1)}>−</QtyBtn>
                <span className="w-6 text-center font-bold tabular-nums">{l.qty}</span>
                <QtyBtn onClick={() => onQty(l.menu_item_id, +1)}>+</QtyBtn>
              </div>
              <div className="w-20 text-end font-semibold">{formatMoney(l.unit_price * l.qty, currency)}</div>
            </li>
          ))}
        </ul>
      )}

      {/* Receipt toggle — clean switch, looks right on every screen */}
      <div className="flex items-center justify-between rounded-xl soft px-3.5 py-2.5 mb-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-muted">
          <IconPrinter size={18} /> {t('caisse.receipt')}
        </span>
        <Switch checked={printOn} onChange={onTogglePrint} label={t('caisse.receipt')} />
      </div>

      <div className="border-t border-line pt-3 flex items-center justify-between text-xl font-extrabold">
        <span>{t('common.total')}</span>
        <span>{formatMoney(total, currency)}</span>
      </div>

      <button onClick={onValidate} disabled={busy || cart.length === 0} className="btn-primary w-full mt-4 hidden lg:flex">
        {busy ? t('caisse.saving') : t('caisse.validate')}
      </button>
    </div>
  )
}

function QtyBtn({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      className="grid place-items-center w-8 h-8 rounded-lg soft text-xl font-bold leading-none active:scale-90 transition"
    >
      {children}
    </button>
  )
}
