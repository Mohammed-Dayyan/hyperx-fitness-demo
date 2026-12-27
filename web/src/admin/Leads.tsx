import { useMemo, useState } from 'react'
import { MessageCircle, ArrowRight, UserCheck, X, Phone } from 'lucide-react'
import { useStore } from '../lib/store'
import { fmtDate, relDays, timeAgo, today } from '../lib/date'
import { inr, maskPhone } from '../lib/format'
import type { Lead, LeadStage, PayMode } from '../lib/types'
import { Button, Segmented, Select, Tag, cx } from '../components/ui'
import { PageHead } from './AdminLayout'

const COLS: { stage: LeadStage; title: string; hint: string }[] = [
  { stage: 'new', title: 'New', hint: 'Reply today' },
  { stage: 'trial', title: 'Trial booked', hint: 'Coming in' },
  { stage: 'visited', title: 'Visited', hint: 'Close the deal' },
  { stage: 'joined', title: 'Joined', hint: 'Now members' },
]
const NEXT: Partial<Record<LeadStage, LeadStage>> = { new: 'trial', trial: 'visited' }
const GOAL: Record<string, string> = { loss: 'Lose weight', gain: 'Gain weight', strength: 'Get strong' }

export default function Leads() {
  const s = useStore()
  const [showLost, setShowLost] = useState(false)
  const [joining, setJoining] = useState<string | null>(null)

  const by = useMemo(() => {
    const m = new Map<LeadStage, Lead[]>()
    for (const l of [...s.leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) m.set(l.stage, [...(m.get(l.stage) ?? []), l])
    return m
  }, [s.leads])

  const total = s.leads.length
  const joined = by.get('joined')?.length ?? 0
  const sources = useMemo(() => {
    const c = new Map<string, number>()
    for (const l of s.leads) c.set(l.source, (c.get(l.source) ?? 0) + 1)
    return [...c.entries()].sort((a, b) => b[1] - a[1])
  }, [s.leads])

  return (
    <div>
      <PageHead
        title="Enquiries"
        sub="Every Instagram DM, call, walk-in and website trial in one place, from first message to paid member."
        actions={<Button size="sm" variant="quiet" onClick={() => setShowLost((v) => !v)}>{showLost ? 'Hide' : 'Show'} lost ({by.get('lost')?.length ?? 0})</Button>}
      />

      <div className="flex flex-wrap gap-x-10 gap-y-4 mb-5 rounded-[10px] border border-line bg-plate px-5 py-4">
        <div><p className="text-sm text-smoke">Enquiries, last 14 days</p><p className="num text-[32px] leading-none mt-1">{total}</p></div>
        <div><p className="text-sm text-smoke">Became members</p><p className="num text-[32px] leading-none mt-1">{joined} <span className="text-smoke text-lg">· {Math.round((joined / Math.max(1, total)) * 100)}%</span></p></div>
        <div className="flex-1 min-w-[240px]">
          <p className="text-sm text-smoke">Where they come from</p>
          <div className="flex h-3 rounded-full overflow-hidden mt-2.5">
            {sources.map(([src, n], i) => <span key={src} title={`${src}: ${n}`} className={['bg-hyper', 'bg-chalk', 'bg-smoke', 'bg-warn', 'bg-go'][i]} style={{ width: `${(n / total) * 100}%` }} />)}
          </div>
          <p className="text-xs text-smoke mt-1.5">{sources.map(([src, n]) => `${src} ${n}`).join(' · ')}</p>
        </div>
      </div>

      <div className="-mx-4 sm:mx-0 overflow-x-auto pb-2">
        <div className={cx('grid gap-3 px-4 sm:px-0 min-w-[960px]', showLost ? 'grid-cols-5' : 'grid-cols-4')}>
          {[...COLS, ...(showLost ? [{ stage: 'lost' as LeadStage, title: 'Lost', hint: 'Win-back list' }] : [])].map((c) => {
            const list = by.get(c.stage) ?? []
            return (
              <section key={c.stage} aria-label={c.title} className="rounded-[10px] bg-plate border border-line flex flex-col min-h-[300px]">
                <header className="flex items-baseline justify-between px-3.5 pt-3 pb-2">
                  <h2 className="font-semibold">{c.title} <span className="num text-smoke ml-1">{list.length}</span></h2>
                  <span className="text-xs text-smoke">{c.hint}</span>
                </header>
                <ul className="flex-1 grid content-start gap-2 px-2 pb-2">
                  {list.map((l) => (
                    <li key={l.id} className={cx('rounded border bg-iron p-3', l.fresh ? 'border-hyper shadow-[0_0_0_3px_rgba(46,155,255,.15)]' : 'border-line')}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold leading-tight">{l.name}</p>
                        <Tag tone={l.source === 'Website' ? 'hyper' : 'smoke'}>{l.source}</Tag>
                      </div>
                      <p className="text-sm text-smoke mt-1">{GOAL[l.goal]}{l.bmi ? ` · BMI ${l.bmi}` : ''} · {l.fresh ? <span className="text-hyper font-semibold">just now</span> : timeAgo(l.createdAt)}</p>
                      {l.trialDate && <p className="text-sm mt-1.5">{l.stage === 'visited' ? 'Visited' : 'Trial'} {l.trialDate === today() ? 'today' : relDays(l.trialDate)}{l.trialTime ? `, ${l.trialTime}` : ''}</p>}
                      {l.note && <p className="text-sm text-smoke mt-1.5 italic">“{l.note}”</p>}
                      <p className="text-xs text-smoke mt-1.5 flex items-center gap-1.5"><Phone size={12} /> {maskPhone(l.phone)}{l.followUps > 0 && ` · ${l.followUps} follow-up${l.followUps > 1 ? 's' : ''}`}</p>

                      {c.stage !== 'joined' && c.stage !== 'lost' && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          <Button size="sm" onClick={() => s.followUpLead(l.id)} className="h-8 px-2.5"><MessageCircle size={14} className="text-hyper" /> WhatsApp</Button>
                          {NEXT[c.stage] && <Button size="sm" onClick={() => s.setLeadStage(l.id, NEXT[c.stage]!)} className="h-8 px-2.5">{c.stage === 'new' ? 'Trial booked' : 'Visited'} <ArrowRight size={14} /></Button>}
                          {c.stage !== 'new' && <Button size="sm" onClick={() => setJoining(joining === l.id ? null : l.id)} className="h-8 px-2.5"><UserCheck size={14} /> Joined</Button>}
                          <Button size="sm" variant="quiet" aria-label={`Mark ${l.name} lost`} onClick={() => s.setLeadStage(l.id, 'lost')} className="h-8 px-2"><X size={14} /></Button>
                        </div>
                      )}
                      {joining === l.id && <JoinForm lead={l} onDone={() => setJoining(null)} />}
                      {c.stage === 'joined' && <p className="text-xs text-go mt-2">Member since {fmtDate(l.trialDate ?? today())}</p>}
                    </li>
                  ))}
                  {list.length === 0 && <li className="text-sm text-smoke px-2 py-6 text-center">Nothing here</li>}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function JoinForm({ lead, onDone }: { lead: Lead; onDone: () => void }) {
  const s = useStore()
  const offer = s.offers.find((o) => o.active)
  const [planId, setPlanId] = useState('p_12m')
  const [mode, setMode] = useState<PayMode>('UPI')
  const plan = s.plans.find((p) => p.id === planId)!
  const amount = offer?.prices[planId] ?? plan.price
  return (
    <div className="mt-3 rounded border border-line bg-plate p-2.5 grid gap-2">
      <Select aria-label="Plan" value={planId} onChange={(e) => setPlanId(e.target.value)} className="h-9 text-sm">
        {s.plans.map((p) => <option key={p.id} value={p.id}>{p.name} · {inr(offer?.prices[p.id] ?? p.price)}</option>)}
      </Select>
      <Segmented<PayMode> label="Payment mode" value={mode} onChange={setMode} options={[{ value: 'UPI', label: 'UPI' }, { value: 'Cash', label: 'Cash' }, { value: 'Card', label: 'Card' }]} />
      <Button size="sm" variant="primary" onClick={() => { const m = s.convertLead(lead.id, planId, mode); if (m) s.toast({ title: `${lead.name} is now a member`, body: `${inr(amount)} recorded. Receipt + GST invoice sent.`, tone: 'ok' }); onDone() }}>
        Collect {inr(amount)} & add member
      </Button>
    </div>
  )
}
