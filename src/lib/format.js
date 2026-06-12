// Money is stored everywhere as an integer number of **millimes** (1 DT = 1000 millimes).
// Display and user input use **dinars**.

export function millimesToDinars(millimes) {
  return Number(millimes || 0) / 1000
}

/** Parse a dinar value typed by the user (accepts "2", "2.5", "2,500") into millimes. */
export function dinarsToMillimes(value) {
  const n = parseFloat(String(value).replace(',', '.'))
  return Number.isFinite(n) ? Math.round(n * 1000) : 0
}

/** Format a millime amount as dinars, e.g. 2000 → "2 DT", 2500 → "2.5 DT". */
export function formatMoney(millimes, currency = 'DT') {
  const dinars = millimesToDinars(millimes)
  const text = dinars.toLocaleString('en-US', { maximumFractionDigits: 3, useGrouping: false })
  return `${text} ${currency}`
}

/** Today's date as YYYY-MM-DD in the café's timezone (matches DB business_date). */
export function businessToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Tunis',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

/** Short HH:MM time in the café's timezone. */
export function formatTime(iso) {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Africa/Tunis',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

/** Shift a YYYY-MM-DD string by `delta` days, returning YYYY-MM-DD. */
export function addDays(dateStr, delta) {
  const d = new Date(dateStr + 'T12:00:00')
  d.setDate(d.getDate() + delta)
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

/** Trigger a browser download of CSV text. */
export function downloadCsv(filename, rows) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/** Readable date (e.g. 12/06/2026) in the café's timezone. */
export function formatDate(value) {
  const d = typeof value === 'string' && value.length === 10 ? new Date(value + 'T12:00:00') : new Date(value)
  return new Intl.DateTimeFormat('fr-FR', { timeZone: 'Africa/Tunis' }).format(d)
}
