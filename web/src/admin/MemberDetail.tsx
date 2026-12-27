import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle, ScanLine, RefreshCcw, Phone } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useStore } from '../lib/store'
import { DIETS } from '../lib/seed'
import { GST_RATE } from '../lib/gym'
import { memberStatus, STATUS_LABEL, daysSinceVisit, streak, type MemberStatus } from '../lib/selectors'
import { addDays, fmtDate, fmtDow, relDays, today, toISODate } from '../lib/date'
import { bmi, bmiBand, inr, maskPhone } from '../lib/format'
import { Button, DemoNote, Empty, Field, Panel, Select, Tag, cx } from '../components/ui'
import { Bubble } from '../components/Overlays'
import { PageHead } from './AdminLayout'
import { AXIS, ChartTip, GRID, usePlanName } from './manage/shared'
import type { PayMode } from '../lib/types'

const TONE: Record<MemberStatus, 'go' | 'warn' | 'blaze' | 'hyper'> = { active: 'go', expiring: 'warn', expired: 'blaze', 'at-risk': 'hyper' }
const GOAL = { loss: 'Weight loss', gain: 'Weight gain', strength: 'Strength' } as const

export default function MemberDetail() {
  const { id } = useParams()
  const m = useStore((s) => s.members.find((x) => x.id === id))
  const plans = useStore((s) => s.plans)
  const staff = useStore((s) => s.staff)
  const payments = useStore((s) => s.payments)
  const checkins = useStore((s) => s.checkins)
  const messages = useStore((s) => s.messages)
  const offer = useStore((s) => s.offers.find((o) => o.active))
  const { renewMember, checkIn, sendTemplate, setTrainer, setDiet, toast } = useStore.getState()
  const planName = usePlanName()

  const [planId, setPlanId] = useState(m?.planId ?? 'p_12m')
  const [mode, setMode] = useState<PayMode>('UPI')

  const visits = useMemo(() => new Set(checkins.filter((c) => c.memberId === id).map((c) => toISODate(new Date(c.ts)))), [checkins, id])
  const myPays = useMemo(() => payments.filter((p) => p.memberId === id).sort((a, b) => b.date.localeCompare(a.date)), [payments, id])
  const myMsgs = useMemo(() => messages.filter((x) => x.toId === id).slice(0, 6), [messages, id])

  if (!m) {
    return (
      <>
        <Link to="/admin/members" className="inline-flex items-center gap-1 text-sm text-smoke hover:text-chalk mb-4"><ArrowLeft size={16} /> Members</Link>
        <Empty title="Member not found" body="They may have been removed when the demo was reset." />
      </>
    )
  }

  const st = memberStatus(m)
  const lastKg = m.weights.at(-1)?.kg
  const firstKg = m.weights[0]?.kg
  const b = lastKg ? bmi(lastKg, m.heightCm) : undefined
  const band = b ? bmiBand(b) : undefined
  const trainers = staff.filter((s) => s.role === 'Head coach' || s.role === 'Trainer')
  const diets = DIETS.filter((d) => m.goal === 'strength' || d.goal === m.goal)
  const price = offer?.prices[planId] ?? plans.find((p) => p.id === planId)?.price ?? 0
  const T = today()
  const days = Array.from({ length: 28 }, (_, i) => addDays(T, -27 + i))
  const visits28 = days.filter((d) => visits.has(d)).length

  const doRenew = () => {
    renewMember(m.id, planId, mode)
    toast({ title: `${m.name.split(' ')[0]} renewed`, body: `${planName(planId)} · ${inr(price)} by ${mode}. Receipt sent on WhatsApp.`, tone: 'ok' })
  }

  return (
    <>
      <Link to="/admin/members" className="inline-flex items-center gap-1 h-9 text-sm text-smoke hover:text-chalk mb-2"><ArrowLeft size={16} strokeWidth={1.75} /> Members</Link>
      <PageHead
        title={m.name}
        sub={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Tag tone={TONE[st]}>{STATUS_LABEL[st]}</Tag>
            <span>{planName(m.planId)} · valid till {fmtDate(m.endDate, true)} ({relDays(m.endDate)})</span>
            <a href={`tel:+91${m.phone}`} className="inline-flex items-center gap-1 hover:text-chalk"><Phone size={14} strokeWidth={1.75} /> {maskPhone(m.phone)}</a>
          </span>
        }
        actions={
          <>
            <Button size="sm" onClick={() => { checkIn(m.id, 'Desk'); toast({ title: `${m.name.split(' ')[0]} checked in`, tone: 'ok' }) }}><ScanLine size={16} strokeWidth={1.75} /> Check in now</Button>
            <Button size="sm" onClick={() => sendTemplate('a_renew7', m)}><MessageCircle size={16} strokeWidth={1.75} /> Send renewal reminder</Button>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="grid gap-5 content-start">
          <Panel title="Weight" sub={`${GOAL[m.goal]} goal · ${m.heightCm} cm · age ${m.age}`}>
            {m.weights.length > 1 ? (
              <>
                <div className="flex flex-wrap gap-x-8 gap-y-2 px-5 pb-2">
                  <p><span className="num text-[30px]">{lastKg}</span> <span className="text-smoke text-sm">kg now</span></p>
                  {firstKg !== undefined && lastKg !== undefined && (
                    <p><span className={cx('num text-[30px]', (m.goal === 'loss' ? lastKg < firstKg : lastKg > firstKg) ? 'text-go' : 'text-chalk')}>{lastKg - firstKg > 0 ? '+' : ''}{(lastKg - firstKg).toFixed(1)}</span> <span className="text-smoke text-sm">kg since {fmtDate(m.weights[0]!.date)}</span></p>
                  )}
                  {b && band && <p><span className="num text-[30px]">{b}</span> <span className="text-sm text-smoke">BMI · </span><Tag tone={band.tone}>{band.label}</Tag></p>}
                </div>
                <div className="h-[200px] px-2 pb-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={m.weights.map((w) => ({ d: fmtDate(w.date), kg: w.kg }))} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
                      <CartesianGrid {...GRID} />
                      <XAxis dataKey="d" {...AXIS} interval="preserveStartEnd" />
                      <YAxis {...AXIS} domain={['dataMin - 1', 'dataMax + 1']} width={44} axisLine={false} />
                      <Tooltip content={<ChartTip fmt={(v) => `${v} kg`} />} cursor={{ stroke: '#2B2F38' }} />
                      <Line type="monotone" dataKey="kg" name="Weight" stroke="#2E9BFF" strokeWidth={2.5} dot={{ r: 3, fill: '#2E9BFF' }} activeDot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <Empty title="No weigh-ins yet" body="Weight is logged by the trainer or by the member in the app." />
            )}
          </Panel>

          <Panel title="Attendance, last 28 days" sub={`${visits28} visits · ${streak(checkins, m.id)}-day streak · last seen ${daysSinceVisit(m) === 0 ? 'today' : `${daysSinceVisit(m)} days ago`}`}>
            <div className="px-5 pb-5">
              <div className="grid grid-cols-7 gap-1.5 max-w-[360px]">
                {days.slice(0, 7).map((d) => <span key={'h' + d} className="text-[11px] text-smoke text-center">{fmtDow(d).slice(0, 2)}</span>)}
                {days.map((d) => (
                  <span
                    key={d}
                    title={`${fmtDate(d)}${visits.has(d) ? ' · visited' : ''}`}
                    className={cx('aspect-square rounded-[3px] grid place-items-center text-[11px]', visits.has(d) ? 'bg-hyper text-iron font-semibold' : 'bg-rack text-smoke/60', d === T && 'ring-1 ring-chalk')}
                  >
                    {Number(d.slice(8))}
                  </span>
                ))}
              </div>
            </div>
          </Panel>

          <Panel title="Payments" sub={`Prices include ${GST_RATE * 100}% GST`}>
            {myPays.length === 0 ? <Empty title="No payments recorded" /> : (
              <ul className="px-5 pb-3">
                {myPays.map((p) => {
                  const taxable = p.amount / (1 + GST_RATE)
                  return (
                    <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 py-2.5 border-t border-line first:border-0">
                      <span>
                        <span className="block font-semibold">{p.kind === 'pt' ? 'Personal training' : planName(p.planId)}</span>
                        <span className="block text-xs text-smoke">{fmtDate(p.date, true)} · {p.mode} · {p.invoice}</span>
                      </span>
                      <span className="text-right">
                        <span className="block num text-lg">{inr(p.amount)}</span>
                        <span className="block text-xs text-smoke">{inr(taxable)} + GST {inr(p.amount - taxable)}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>
        </div>

        <div className="grid gap-5 content-start">
          <Panel title="Renew membership" sub={offer ? `${offer.title} prices apply automatically` : undefined}>
            <div className="px-5 pb-5 grid gap-3">
              <Field label="Plan" htmlFor="md-plan">
                <Select id="md-plan" value={planId} onChange={(e) => setPlanId(e.target.value)}>
                  {plans.map((p) => <option key={p.id} value={p.id}>{p.name} · {inr(offer?.prices[p.id] ?? p.price)}</option>)}
                </Select>
              </Field>
              <Field label="Paid by" htmlFor="md-mode">
                <Select id="md-mode" value={mode} onChange={(e) => setMode(e.target.value as PayMode)}>
                  <option>UPI</option><option>Cash</option><option>Card</option>
                </Select>
              </Field>
              <Button variant="primary" onClick={doRenew}><RefreshCcw size={16} strokeWidth={1.75} /> Record {inr(price)} and renew</Button>
              <p className="text-xs text-smoke">Extends from {fmtDate(m.endDate >= T ? m.endDate : T)}. A GST invoice goes to the member on WhatsApp.</p>
            </div>
          </Panel>

          <Panel title="Trainer and diet">
            <div className="px-5 pb-5 grid gap-3">
              <Field label="Personal trainer" htmlFor="md-trainer">
                <Select id="md-trainer" value={m.trainerId ?? ''} onChange={(e) => { setTrainer(m.id, e.target.value || undefined); toast({ title: e.target.value ? 'Trainer assigned' : 'PT removed', tone: 'ok' }) }}>
                  <option value="">No personal training</option>
                  {trainers.map((t) => <option key={t.id} value={t.id}>{t.name}{t.real ? '' : ' (sample)'}</option>)}
                </Select>
              </Field>
              <Field label="Diet plan" htmlFor="md-diet" hint="Shows up in the member’s app the moment you pick it.">
                <Select id="md-diet" value={m.dietId ?? ''} onChange={(e) => { setDiet(m.id, e.target.value); toast({ title: 'Diet plan assigned', tone: 'ok' }) }}>
                  <option value="" disabled>Pick a plan</option>
                  {diets.map((d) => <option key={d.id} value={d.id}>{d.name} · {d.kcal} kcal</option>)}
                </Select>
              </Field>
            </div>
          </Panel>

          <Panel title="WhatsApp history" sub={<DemoNote>Messages are simulated</DemoNote>}>
            {myMsgs.length === 0 ? (
              <Empty title="No messages yet" body="Send a reminder to see it here." />
            ) : (
              <div className="mx-4 mb-4 rounded-md bg-[#0b141a] p-3 grid gap-2">
                {myMsgs.slice().reverse().map((x) => <Bubble key={x.id} m={x} />)}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}
