import { formatMoney, formatDate, formatTime } from '../lib/format'

/** Per-paper-width layout tuning (thermal rolls vs A4). */
const PAPER = {
  '80mm': { width: '72mm', font: '12px', pad: '3mm' },
  '58mm': { width: '54mm', font: '11px', pad: '2mm' },
  a4: { width: '180mm', font: '13px', pad: '10mm' },
}

/**
 * A printable receipt. Rendered into #print-root only while printing.
 * `items` = [{ name, qty, unit_price, line_total }]
 */
export default function Receipt({
  header,
  footer,
  paperWidth = '80mm',
  currency = 'DT',
  items = [],
  total = 0,
  createdAt,
  orderRef,
}) {
  const p = PAPER[paperWidth] || PAPER['80mm']
  const when = createdAt || new Date().toISOString()

  return (
    <div
      style={{
        width: p.width,
        padding: p.pad,
        fontSize: p.font,
        fontFamily: "'Courier New', monospace",
        color: '#000',
        background: '#fff',
        lineHeight: 1.35,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '1.15em' }}>
        {header}
      </div>

      <div style={{ textAlign: 'center', margin: '4px 0 8px' }}>
        {formatDate(when)} — {formatTime(when)}
        {orderRef ? ` · N°${orderRef}` : ''}
      </div>

      <Divider />

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          {items.map((it, i) => (
            <tr key={i}>
              <td style={{ verticalAlign: 'top', paddingBottom: 2 }}>
                {it.qty} × {it.name}
              </td>
              <td
                style={{
                  verticalAlign: 'top',
                  textAlign: 'right',
                  whiteSpace: 'nowrap',
                  paddingBottom: 2,
                  paddingLeft: 6,
                }}
              >
                {formatMoney(it.line_total, currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Divider />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontWeight: 700,
          fontSize: '1.2em',
          marginTop: 4,
        }}
      >
        <span>TOTAL</span>
        <span>{formatMoney(total, currency)}</span>
      </div>

      <div style={{ textAlign: 'center', marginTop: 10 }}>{footer}</div>
    </div>
  )
}

function Divider() {
  return (
    <div
      style={{
        borderTop: '1px dashed #000',
        margin: '6px 0',
      }}
    />
  )
}
