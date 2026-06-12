import { createContext, useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Receipt from '../components/Receipt'

const PrintContext = createContext(null)

export function PrintProvider({ children }) {
  const [data, setData] = useState(null)
  const printRoot = typeof document !== 'undefined' ? document.getElementById('print-root') : null

  // Render the receipt, wait for the browser to actually paint it (two
  // animation frames), then print. The receipt is kept mounted until the
  // browser reports printing finished (`afterprint`) so the PDF/preview is
  // never captured while empty. A timeout backs this up if `afterprint`
  // doesn't fire.
  useEffect(() => {
    if (!data) return
    let cleared = false
    const clear = () => {
      if (cleared) return
      cleared = true
      setData(null)
    }

    let fallback
    const raf1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.addEventListener('afterprint', clear, { once: true })
        window.print()
        fallback = setTimeout(clear, 1500)
      })
    })

    return () => {
      cancelAnimationFrame(raf1)
      clearTimeout(fallback)
      window.removeEventListener('afterprint', clear)
    }
  }, [data])

  return (
    <PrintContext.Provider value={{ printReceipt: setData }}>
      {children}
      {data && printRoot && createPortal(<Receipt {...data} />, printRoot)}
    </PrintContext.Provider>
  )
}

export function usePrint() {
  const ctx = useContext(PrintContext)
  if (!ctx) throw new Error('usePrint must be used within PrintProvider')
  return ctx
}
