import { createContext, useContext, useCallback, useState } from 'react'
import { IconCheck, IconX } from '../components/icons'

const ToastContext = createContext(null)
let nextId = 1

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const notify = useCallback(
    (text, type = 'success') => {
      const id = nextId++
      setToasts((list) => [...list, { id, text, type }])
      setTimeout(() => dismiss(id), 2600)
    },
    [dismiss]
  )

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="fixed top-4 inset-x-0 z-[60] flex flex-col items-center gap-2 px-4 pointer-events-none">
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onClose={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastCard({ toast, onClose }) {
  const ok = toast.type === 'success'
  return (
    <div
      className="pointer-events-auto w-full max-w-sm animate-toast-in overflow-hidden rounded-2xl bg-white dark:bg-[#1f1f24] shadow-lifted border border-line"
      role="status"
    >
      <div className="flex items-center gap-3 p-3.5">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${
            ok ? 'bg-emerald-500' : 'bg-red-500'
          }`}
        >
          {ok ? <IconCheck size={20} /> : <IconX size={20} />}
        </span>
        <p className="flex-1 font-semibold text-coffee-900 dark:text-cream">{toast.text}</p>
        <button onClick={onClose} className="text-muted hover:opacity-70 p-1" aria-label="Close">
          <IconX size={18} />
        </button>
      </div>
      <div className={`h-1 ${ok ? 'bg-emerald-500' : 'bg-red-500'} animate-shrink origin-left rtl:origin-right`} />
    </div>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
