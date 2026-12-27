import type { ReactNode } from 'react'
import { useStore } from '../../lib/store'
import { cx } from '../../components/ui'

/** Recharts styling shared across admin screens. */
export const AXIS = { stroke: '#2B2F38', tick: { fill: '#A6AAB2', fontSize: 12 }, tickLine: false } as const
export const GRID = { stroke: '#2B2F38', strokeDasharray: '0', vertical: false } as const

type TipPayload = { name?: string | number; value?: number | string; color?: string; dataKey?: string | number }
export function ChartTip({ active, payload, label, fmt }: { active?: boolean; payload?: TipPayload[]; label?: string | number; fmt?: (v: number) => string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-md border border-line bg-plate px-3 py-2 text-sm shadow-[0_8px_24px_rgba(0,0,0,.5)]">
      {label !== undefined && <p className="text-smoke text-xs mb-1">{label}</p>}
      {payload.map((p) => (
        <p key={String(p.dataKey ?? p.name)} className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="text-smoke">{p.name}</span>
          <span className="num ml-auto pl-3">{fmt ? fmt(Number(p.value)) : p.value}</span>
        </p>
      ))}
    </div>
  )
}

export function usePlanName() {
  const plans = useStore((s) => s.plans)
  return (id: string) => plans.find((p) => p.id === id)?.name ?? '—'
}

export function useStaffName() {
  const staff = useStore((s) => s.staff)
  return (id?: string) => (id ? staff.find((p) => p.id === id)?.name ?? '—' : '—')
}

/** Filter chip with a count. */
export function Chip({ active, onClick, children, count }: { active: boolean; onClick: () => void; children: ReactNode; count?: number }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        'inline-flex items-center gap-2 h-10 px-3 rounded border text-sm font-semibold transition-colors duration-150 whitespace-nowrap',
        active ? 'bg-chalk text-iron border-chalk' : 'border-line text-smoke hover:text-chalk hover:border-smoke/60',
      )}
    >
      {children}
      {count !== undefined && <span className={cx('num', active ? 'text-iron/70' : 'text-chalk')}>{count}</span>}
    </button>
  )
}

/** A big figure with a label: used for summaries in a single ruled row. */
export function Figure({ label, value, tone, sub }: { label: string; value: ReactNode; tone?: 'go' | 'warn' | 'blaze' | 'hyper'; sub?: ReactNode }) {
  const c = tone ? { go: 'text-go', warn: 'text-warn', blaze: 'text-blaze', hyper: 'text-hyper' }[tone] : 'text-chalk'
  return (
    <div className="py-3 pr-4">
      <p className="text-sm text-smoke">{label}</p>
      <p className={cx('num text-[34px] leading-none mt-1', c)}>{value}</p>
      {sub && <p className="text-xs text-smoke mt-1">{sub}</p>}
    </div>
  )
}

export function FigureRow({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:gap-x-8 border-y border-line mb-6 [&>*]:min-w-[140px]">{children}</div>
}
