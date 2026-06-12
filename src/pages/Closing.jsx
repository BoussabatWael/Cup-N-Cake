import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { useSettings } from '../contexts/SettingsContext'
import { useToast } from '../contexts/ToastContext'
import { fetchOrdersForDate, fetchClosingForDate, upsertClosing } from '../lib/api'
import { formatMoney, formatTime, businessToday, millimesToDinars, dinarsToMillimes } from '../lib/format'

export default function Closing() {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const { settings } = useSettings()
  const { notify } = useToast()
  const lang = i18n.language
  const currency = settings.currency
  const today = businessToday()

  const [orders, setOrders] = useState([])
  const [closing, setClosing] = useState(null)
  const [counted, setCounted] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    Promise.all([fetchOrdersForDate(today), fetchClosingForDate(today)])
      .then(([o, c]) => {
        setOrders(o)
        setClosing(c)
        if (c) setCounted(String(millimesToDinars(c.counted_cash)))
      })
      .finally(() => setLoading(false))
  }, [today])

  const totalSales = orders.reduce((s, o) => s + o.total, 0)
  const orderCount = orders.length

  // Aggregate quantities + amounts per menu item across the day.
  const breakdown = useMemo(() => {
    const map = new Map()
    for (const o of orders) {
      for (const it of o.order_items || []) {
        const key = it.name_fr
        const cur = map.get(key) || { name_fr: it.name_fr, name_ar: it.name_ar, qty: 0, amount: 0 }
        cur.qty += it.qty
        cur.amount += it.line_total
        map.set(key, cur)
      }
    }
    return [...map.values()].sort((a, b) => b.amount - a.amount)
  }, [orders])

  const countedNum = counted === '' ? null : dinarsToMillimes(counted) // stored in millimes
  const diff = countedNum === null ? null : countedNum - totalSales

  async function save() {
    if (countedNum === null || busy) return
    setBusy(true)
    try {
      const saved = await upsertClosing({
        business_date: today,
        total_sales: totalSales,
        order_count: orderCount,
        counted_cash: countedNum,
        difference: diff,
        closed_by: user?.id,
      })
      setClosing(saved)
      notify(t('closing.saved'), 'success')
    } catch {
      notify(t('caisse.error'), 'error')
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return <div className="text-center text-muted py-16">{t('common.loading')}</div>
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {closing && (
        <div className="rounded-xl soft text-muted px-4 py-2.5 text-sm text-center font-medium">
          {t('closing.alreadyClosed', { time: formatTime(closing.closed_at) })}
        </div>
      )}

      {/* Sales summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-5 text-center">
          <div className="text-sm text-muted font-medium">{t('closing.sales')}</div>
          <div className="text-3xl font-extrabold mt-0.5">{formatMoney(totalSales, currency)}</div>
        </div>
        <div className="card p-5 text-center">
          <div className="text-sm text-muted font-medium">{t('closing.ordersCount')}</div>
          <div className="text-3xl font-extrabold text-accent mt-0.5">{orderCount}</div>
        </div>
      </div>

      {/* Cash reconciliation */}
      <div className="card p-5 space-y-4">
        <div>
          <label className="label" htmlFor="counted">
            {t('closing.countedCash')} ({currency})
          </label>
          <input
            id="counted"
            type="number"
            step="any"
            min="0"
            inputMode="decimal"
            className="input text-2xl font-extrabold text-center"
            value={counted}
            onChange={(e) => setCounted(e.target.value)}
            placeholder="0"
          />
        </div>

        {diff !== null && <DiffBanner diff={diff} currency={currency} />}

        <button onClick={save} disabled={busy || countedNum === null} className="btn-primary w-full">
          {busy ? t('common.loading') : t('closing.save')}
        </button>
      </div>

      {/* Breakdown */}
      <div className="card p-5">
        <h2 className="text-lg font-extrabold mb-3">{t('closing.breakdown')}</h2>
        {breakdown.length === 0 ? (
          <p className="text-muted text-center py-4">{t('closing.noSales')}</p>
        ) : (
          <table className="w-full text-sm">
            <tbody>
              {breakdown.map((b) => (
                <tr key={b.name_fr} className="border-b border-line last:border-0">
                  <td className="py-2.5">{lang === 'ar' ? b.name_ar : b.name_fr}</td>
                  <td className="py-2.5 text-center text-muted w-16">×{b.qty}</td>
                  <td className="py-2.5 text-end font-semibold w-28">{formatMoney(b.amount, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function DiffBanner({ diff, currency }) {
  const { t } = useTranslation()
  if (diff === 0) {
    return (
      <div className="rounded-xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 px-4 py-3 text-center font-bold">
        {t('closing.match')}
      </div>
    )
  }
  const isShort = diff < 0
  return (
    <div
      className={`rounded-xl px-4 py-3 text-center font-bold ${
        isShort
          ? 'bg-red-100 dark:bg-red-500/15 text-red-700 dark:text-red-300'
          : 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
      }`}
    >
      {t('closing.difference')}: {isShort ? t('closing.short') : t('closing.over')}{' '}
      {formatMoney(Math.abs(diff), currency)}
    </div>
  )
}
