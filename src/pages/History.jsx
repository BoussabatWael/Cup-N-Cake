import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSettings } from '../contexts/SettingsContext'
import { fetchOrdersBetween, fetchClosingsBetween } from '../lib/api'
import { formatMoney, formatDate, businessToday, addDays, downloadCsv, millimesToDinars } from '../lib/format'
import { IconDownload } from '../components/icons'

export default function History() {
  const { t } = useTranslation()
  const { settings } = useSettings()
  const currency = settings.currency
  const today = businessToday()

  const [from, setFrom] = useState(addDays(today, -29))
  const [to, setTo] = useState(today)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const [orders, closings] = await Promise.all([
        fetchOrdersBetween(from, to),
        fetchClosingsBetween(from, to),
      ])
      // Aggregate orders per day.
      const byDay = new Map()
      for (const o of orders) {
        const d = byDay.get(o.business_date) || { date: o.business_date, sales: 0, count: 0 }
        d.sales += o.total
        d.count += 1
        byDay.set(o.business_date, d)
      }
      // Merge closing info.
      for (const c of closings) {
        const d = byDay.get(c.business_date) || {
          date: c.business_date,
          sales: c.total_sales,
          count: c.order_count,
        }
        d.counted = c.counted_cash
        d.difference = c.difference
        byDay.set(c.business_date, d)
      }
      setRows([...byDay.values()].sort((a, b) => (a.date < b.date ? 1 : -1)))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const periodTotal = useMemo(() => rows.reduce((s, r) => s + r.sales, 0), [rows])

  function exportCsv() {
    const header = [t('history.day'), t('history.sales'), t('history.ordersShort'), t('history.counted'), t('history.difference')]
    const body = rows.map((r) => [
      formatDate(r.date),
      millimesToDinars(r.sales),
      r.count,
      r.counted == null ? '' : millimesToDinars(r.counted),
      r.difference == null ? '' : millimesToDinars(r.difference),
    ])
    downloadCsv(`cup-n-cake_${from}_${to}.csv`, [header, ...body])
  }

  function diffClass(d) {
    if (d === 0) return 'text-emerald-600 dark:text-emerald-400'
    return d < 0 ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
  }

  return (
    <div className="space-y-4">
      {/* Date range picker */}
      <div className="card p-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[8rem]">
          <label className="label" htmlFor="from">{t('history.from')}</label>
          <input id="from" type="date" className="input" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="flex-1 min-w-[8rem]">
          <label className="label" htmlFor="to">{t('history.to')}</label>
          <input id="to" type="date" className="input" value={to} min={from} max={today} onChange={(e) => setTo(e.target.value)} />
        </div>
        <button onClick={load} className="btn-primary">{t('history.show')}</button>
        {rows.length > 0 && (
          <button onClick={exportCsv} className="btn-ghost">
            <IconDownload size={18} /> {t('history.export')}
          </button>
        )}
      </div>

      {/* Period total */}
      <div className="card p-5 flex items-center justify-between">
        <span className="text-muted font-medium">{t('history.periodTotal')}</span>
        <span className="text-2xl font-extrabold">{formatMoney(periodTotal, currency)}</span>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center text-muted py-16">{t('common.loading')}</div>
      ) : rows.length === 0 ? (
        <div className="card p-10 text-center text-muted">{t('history.empty')}</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm min-w-[34rem]">
            <thead className="soft text-muted">
              <tr>
                <th className="text-start p-3 font-semibold">{t('history.day')}</th>
                <th className="text-end p-3 font-semibold">{t('history.sales')}</th>
                <th className="text-center p-3 font-semibold">{t('history.ordersShort')}</th>
                <th className="text-end p-3 font-semibold">{t('history.counted')}</th>
                <th className="text-end p-3 font-semibold">{t('history.difference')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.date} className="border-t border-line">
                  <td className="p-3 font-medium">{formatDate(r.date)}</td>
                  <td className="p-3 text-end font-semibold">{formatMoney(r.sales, currency)}</td>
                  <td className="p-3 text-center text-muted">{r.count}</td>
                  <td className="p-3 text-end text-muted">
                    {r.counted == null ? '—' : formatMoney(r.counted, currency)}
                  </td>
                  <td className="p-3 text-end font-semibold">
                    {r.difference == null ? (
                      <span className="text-muted">—</span>
                    ) : (
                      <span className={diffClass(r.difference)}>
                        {r.difference > 0 ? '+' : ''}
                        {formatMoney(r.difference, currency)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
