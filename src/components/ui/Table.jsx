export function Table({ children, className = '' }) {
  return (
    <div className={['overflow-x-auto rounded-lg border border-border', className].join(' ')}>
      <table className="w-full text-sm">{children}</table>
    </div>
  )
}

export function Thead({ children }) {
  return (
    <thead className="border-b border-border bg-surface2">
      {children}
    </thead>
  )
}

export function Th({ children, className = '', align = 'left', sortable, onSort, sortDir }) {
  return (
    <th
      className={[
        'px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide whitespace-nowrap',
        align === 'right' ? 'text-right' : 'text-left',
        sortable ? 'cursor-pointer select-none hover:text-text transition-colors' : '',
        className,
      ].join(' ')}
      onClick={sortable ? onSort : undefined}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        {sortable && (
          <span className="text-muted/50">
            {sortDir === 'asc' ? '↑' : sortDir === 'desc' ? '↓' : '↕'}
          </span>
        )}
      </span>
    </th>
  )
}

export function Tbody({ children }) {
  return <tbody className="divide-y divide-border">{children}</tbody>
}

export function Tr({ children, onClick, className = '', hover = true }) {
  return (
    <tr
      onClick={onClick}
      className={[
        'bg-surface transition-colors',
        hover ? 'hover:bg-surface2' : '',
        onClick ? 'cursor-pointer' : '',
        className,
      ].join(' ')}
    >
      {children}
    </tr>
  )
}

export function Td({ children, className = '', align = 'left' }) {
  return (
    <td
      className={[
        'px-4 py-3 text-text whitespace-nowrap',
        align === 'right' ? 'text-right' : 'text-left',
        className,
      ].join(' ')}
    >
      {children}
    </td>
  )
}
