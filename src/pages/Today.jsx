import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSettings } from '../contexts/SettingsContext'
import { usePrint } from '../contexts/PrintContext'
import { useToast } from '../contexts/ToastContext'
import { fetchTodayOrders, deleteOrder } from '../lib/api'
import { formatMoney, formatTime } from '../lib/format'
import { IconPrinter, IconTrash, IconChevron } from '../components/icons'

export default function Today() {
  const { t, i18n } = useTranslation()
  const { settings } = useSettings()
  const { printReceipt } = usePrint()
  const { notify } = useToast()
  const lang = i18n.language
  const currency = settings.currency

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [openId, setOpenId] = useState(null)

  function reprint(o, e) {
    e.stopPropagation()
    printReceipt({
      header: settings.receipt_header,
      footer: settings.receipt_footer,
      paperWidth: settings.paper_width,
      currency,
      createdAt: o.created_at,
      items: (o.order_items || []).map((it) => ({
        name: lang === 'ar' ? it.name_ar : it.name_fr,
        qty: it.qty,
        unit_price: it.unit_price,
        line_total: it.line_total,
      })),
      total: o.total,
    })
  }

  async function load() {
    setLoading(true)
    try {
      setOrders(await fetchTodayOrders())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(id, e) {
    e.stopPropagation()
    if (!window.confirm(t('today.confirmDelete'))) return
    await deleteOrder(id)
    setOrders((prev) => prev.filter((o) => o.id !== id))
    notify(t('today.deleted'), 'success')
  }

  const dayTotal = orders.reduce((s, o) => s + o.total, 0)

  if (loading) {
    return <div className="text-center text-muted py-16">{t('common.loading')}</div>
  }

  return (
    <div className="space-y-4">
      {/* Summary header */}
      <div className="card p-6 flex items-center justify-between">
        <div>
          <div className="text-sm text-muted font-medium">{t('today.totalDay')}</div>
          <div className="text-3xl font-extrabold mt-0.5">{formatMoney(dayTotal, currency)}</div>
        </div>
        <div className="text-end">
          <div className="text-3xl font-extrabold text-accent">{orders.length}</div>
          <div className="text-sm text-muted font-medium">{t('today.orders')}</div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="card p-10 text-center text-muted">{t('today.empty')}</div>
      ) : (
        <ul className="space-y-2.5">
          {orders.map((o, idx) => {
            const items = o.order_items || []
            const isOpen = openId === o.id
            return (
              <li key={o.id} className="card overflow-hidden">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setOpenId(isOpen ? null : o.id)}
                  onKeyDown={(e) => e.key === 'Enter' && setOpenId(isOpen ? null : o.id)}
                  className="w-full p-4 flex items-center gap-3 cursor-pointer select-none"
                >
                  <span className="grid place-items-center w-9 h-9 shrink-0 rounded-full soft font-bold text-sm">
                    {orders.length - idx}
                  </span>
                  <IconChevron
                    size={16}
                    className={`text-muted transition-transform ${isOpen ? 'rotate-90' : ''}`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{formatTime(o.created_at)}</div>
                    <div className="text-xs text-muted">
                      {items.reduce((s, it) => s + it.qty, 0)} {t('today.items')}
                    </div>
                  </div>
                  <div className="font-extrabold text-lg">{formatMoney(o.total, currency)}</div>
                  <button
                    onClick={(e) => reprint(o, e)}
                    className="grid place-items-center ms-1 w-9 h-9 rounded-lg text-muted hover:soft transition"
                    aria-label={t('today.reprint')}
                    title={t('today.reprint')}
                  >
                    <IconPrinter size={18} />
                  </button>
                  <button
                    onClick={(e) => handleDelete(o.id, e)}
                    className="grid place-items-center w-9 h-9 rounded-lg text-red-500 hover:bg-red-500/10 transition"
                    aria-label={t('common.delete')}
                  >
                    <IconTrash size={18} />
                  </button>
                </div>

                {isOpen && (
                  <ul className="px-4 pb-4 pt-1 space-y-1 border-t border-line">
                    {items.map((it) => (
                      <li key={it.id} className="flex justify-between text-sm py-1">
                        <span>{it.qty} × {lang === 'ar' ? it.name_ar : it.name_fr}</span>
                        <span className="text-muted">{formatMoney(it.line_total, currency)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
