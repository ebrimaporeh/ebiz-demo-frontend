import { createContext, useContext } from 'react'

const TabsContext = createContext(null)

export function Tabs({ value, onChange, children, className = '' }) {
  return (
    <TabsContext.Provider value={{ value, onChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

export function TabList({ children, className = '' }) {
  return (
    <div
      className={[
        'flex gap-0 border-b border-border',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  )
}

export function Tab({ value, children, count }) {
  const ctx = useContext(TabsContext)
  const active = ctx?.value === value

  return (
    <button
      onClick={() => ctx?.onChange(value)}
      className={[
        'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap -mb-px',
        active
          ? 'border-accent text-accent'
          : 'border-transparent text-muted hover:text-text hover:border-border2',
      ].join(' ')}
    >
      {children}
      {count != null && (
        <span
          className={[
            'ml-2 text-xs px-1.5 py-0.5 rounded-full',
            active ? 'bg-accent/20 text-accent' : 'bg-surface2 text-muted',
          ].join(' ')}
        >
          {count}
        </span>
      )}
    </button>
  )
}

export function TabPanel({ value: panelValue, children }) {
  const ctx = useContext(TabsContext)
  if (ctx?.value !== panelValue) return null
  return <div>{children}</div>
}
