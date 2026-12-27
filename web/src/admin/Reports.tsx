import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useStore } from '../lib/store'
import { collectedOn, revenueByMonth } from '../lib/selectors'
import { addDays, monthLabel, parseDate, today, toISODate } from '../lib/date'
import { GST_RATE } from '../lib/gym'
import { inr, inrShort } from '../lib/format'
import { DemoNote, Panel } from '../components/ui'
import { PageHead } from './AdminLayout'
import { AXIS, ChartTip, Figure, FigureRow, GRID } from './manage/shared'
import type { LeadSource } from '../lib/types'

const MODE_COLOR = { UPI: '#2E9BFF', Cash: '#F2F1EC', Card: '#A6AAB2' } as const

function Bars({ rows, fmt }: { rows: { label: string; value: number; color?: string }[]; fmt?: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="grid gap-2.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-3 text-sm">
          <span className="text-smoke truncate">{r.label}</span>
          <span className="h-3 rounded-sm bg-rack overflow-hidden"><span className="block h-full rounded-sm" style={{ width: `${(r.value / max) * 100}%`, background: r.color ?? '#2E9BFF' }} /></span>
          <span className="num text-base w-[76px] text-right">{fmt ? fmt(r.value) : r.value}</span>
        </li>
      ))}
    </ul>
  )
}

export default function Reports() {
  const payments = useStore((s) => s.payments)
  const members = useStore((s) => s.members)
  const T = today()
  const monthKey = T.slice(0, 7)

  const rev = useMemo(() => revenueByMonth(payments, 6), [payments])
  const todayCol = collectedOn(payments, T)
  const monthPays = payments.filter((p) => p.date.startsWith(monthKey))
  const monthTotal = monthPays.reduce((a, p) => a + p.amount, 0)
  const taxable = monthTotal / (1 + GST_RATE)
  const gst = monthTotal - taxable
  const byMode = (['UPI', 'Cash', 'Card'] as const).map((mode) => ({ label: mode, value: monthPays.filter((p) => p.mode === mode).reduce((a, p) => a + p.amount, 0), color: MODE_COLOR[mode] }))

  const flow = useMemo(() => {
    const base = parseDate(T)
    return Array.from({ length: 6 }, (_, k) => {
      const d = new Date(base.getFullYear(), base.getMonth() - 5 + k, 1)
      const key = toISODate(d).slice(0, 7)
      return {
        month: monthLabel(toISODate(d)),
        Joined: members.filter((m) => m.startDate.startsWith(key)).length,
        Lapsed: members.filter((m) => m.endDate.startsWith(key) && m.endDate < T).length,
      }
    })
  }, [members, T])

  const activeStart = members.filter((m) => m.startDate < `${monthKey}-01` && m.endDate >= `${monthKey}-01`).length
  const lapsedThisMonth = members.filter((m) => m.endDate.startsWith(monthKey) && m.endDate < T).length
  const churn = activeStart ? lapsedThisMonth / activeStart : 0

  const sources = useMemo(() => {
    const c = new Map<LeadSource, number>()
    members.forEach((m) => c.set(m.joinedVia, (c.get(m.joinedVia) ?? 0) + 1))
    return [...c.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }))
  }, [members])

  const last30 = payments.filter((p) => p.date > addDays(T, -30)).reduce((a, p) => a + p.amount, 0)

  return (
    <>
      <PageHead title="Reports" sub={<>Money, members and where they come from, without opening a spreadsheet. Prices include {GST_RATE * 100}% GST. <DemoNote /></>} />

      <FigureRow>
        <Figure label="Collected today" value={inr(todayCol.total)} sub={`${todayCol.count} payment${todayCol.count === 1 ? '' : 's'}`} />
        <Figure label="This month" value={inrShort(monthTotal)} tone="hyper" />
        <Figure label="Last 30 days" value={inrShort(last30)} />
        <Figure label="Churn this month" value={`${(churn * 100).toFixed(1)}%`} tone={churn > 0.08 ? 'blaze' : churn > 0.04 ? 'warn' : 'go'} sub={`${lapsedThisMonth} of ${activeStart} lapsed`} />
      </FigureRow>

      <Panel title="Revenue by month" sub="Memberships and personal training">
        <div className="h-[280px] px-2 pb-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rev} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="month" {...AXIS} />
              <YAxis {...AXIS} axisLine={false} width={52} tickFormatter={(v: number) => inrShort(v)} />
              <Tooltip content={<ChartTip fmt={inr} />} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
              <Legend wrapperStyle={{ color: '#A6AAB2', fontSize: 13 }} iconType="circle" iconSize={8} />
              <Bar dataKey="membership" name="Memberships" stackId="r" fill="#2E9BFF" />
              <Bar dataKey="pt" name="Personal training" stackId="r" fill="#F2F1EC" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] mt-5">
        <Panel title="Joined vs lapsed" sub="New members against memberships that ran out and weren’t renewed">
          <div className="h-[240px] px-2 pb-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flow} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid {...GRID} />
                <XAxis dataKey="month" {...AXIS} />
                <YAxis {...AXIS} axisLine={false} width={36} allowDecimals={false} />
                <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
                <Legend wrapperStyle={{ color: '#A6AAB2', fontSize: 13 }} iconType="circle" iconSize={8} />
                <Bar dataKey="Joined" fill="#2E9BFF" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Lapsed" fill="#F0283C" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="GST summary, this month" sub="Ready for your accountant">
          <dl className="px-5 pb-5 grid grid-cols-[minmax(0,1fr)_auto] gap-y-2 text-sm">
            <dt className="text-smoke">Total collected</dt><dd className="num text-lg text-right">{inr(monthTotal)}</dd>
            <dt className="text-smoke">Taxable value</dt><dd className="num text-lg text-right">{inr(taxable)}</dd>
            <dt className="text-smoke">CGST 9%</dt><dd className="num text-lg text-right">{inr(gst / 2)}</dd>
            <dt className="text-smoke">SGST 9%</dt><dd className="num text-lg text-right">{inr(gst / 2)}</dd>
            <dt className="font-semibold border-t border-line pt-2">GST payable</dt><dd className="num text-xl text-right border-t border-line pt-2 text-hyper">{inr(gst)}</dd>
            <dt className="text-smoke">Invoices issued</dt><dd className="num text-lg text-right">{monthPays.length}</dd>
          </dl>
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] mt-5">
        <Panel title="How members paid, this month">
          <div className="px-5 pb-5"><Bars rows={byMode} fmt={inrShort} /></div>
        </Panel>
        <Panel title="Where members came from" sub="Instagram is doing real work: worth a proper booking link in the bio.">
          <div className="px-5 pb-5"><Bars rows={sources} /></div>
        </Panel>
      </div>
    </>
  )
}
