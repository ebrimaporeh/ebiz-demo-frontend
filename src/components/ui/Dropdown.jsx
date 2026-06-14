import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Dropdown({ trigger, children, align = 'right' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.1 }}
            className={[
              'absolute z-40 mt-1 min-w-40 bg-surface2 border border-border rounded-lg shadow-lg py-1',
              align === 'right' ? 'right-0' : 'left-0',
            ].join(' ')}
            onClick={() => setOpen(false)}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function DropdownItem({ children, onClick, icon, variant = 'default', disabled }) {
  const colors = {
    default: 'text-text hover:bg-border',
    danger:  'text-danger hover:bg-danger/10',
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={[
        'flex items-center gap-2 w-full px-3 py-2 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
        colors[variant] ?? colors.default,
      ].join(' ')}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </button>
  )
}
