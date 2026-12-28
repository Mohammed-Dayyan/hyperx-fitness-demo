import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Wrench, UserPlus, RefreshCcw, Moon, Cake, CalendarCheck } from 'lucide-react'
import { useStore } from '../lib/store'
import { collectedOn, daysSinceVisit, equipStatus, inGymNow, isOpenNow, revenueByMonth } from '../lib/selectors'
import { today, daysFromToday, fmtDate, parseDate, toISODate } from '../lib/date'
import { inr } from '../lib/format'
import { Button, Panel, cx } from '../components/ui'

const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function Today() {
  const s = useStore()
  const T = today()
  const price = (id: string) => s.plans.find((p) => p.id === id)?.price ?? 0

  const d = useMemo(() => {
    const ending = s.members.filter((m) => { const x = daysFromToday(m.endDate); return x >= 0 && x <= 7 })
    const lapsed = s.members.filter((m) => { const x = daysFromToday(m.endDate); return x < 0 && x >= -30 })
    const quiet = s.members.filter((m) => daysFromToday(m.endDate) > 7 && daysSinceVisit(m) >= 10)
    const newLeads = s.leads.filter((l) => l.stage === 'new')
    const trialsToday = s.leads.filter((l) => l.stage === 'trial' && l.trialDate === T)
    const broken = s.equipment.filter((e) => equipStatus(e) === 'broken')
    const mmdd = T.slice(5)
    const bdays = s.members.filter((m) => m.birthday === mmdd && m.endDate >= T)
    const coll = collectedOn(s.payments, T)
    const rev = revenueByMonth(s.payments, 2)
    const here = isOpenNow() ? inGymNow(s.checkins).length : 0
    const visitsToday = new Set(s.checkins.filter((c) => toISODate(new Date(c.ts)) === T).map((c) => c.memberId)).size
    const active = s.members.filter((m) => m.endDate >= T).length
    const msgs30 = s.automations.reduce((a, x) => a + x.sent30d, 0)
    return { ending, lapsed, quiet, newLeads, trialsToday, broken, bdays, coll, rev, here, visitsToday, active, msgs30 }
  }, [s.members, s.leads, s.equipment, s.payments, s.checkins, s.automations, T])

  const atStake = [...d.ending, ...d.lapsed].reduce((a, m) => a + price(m.planId), 0)
  const offer = s.offers.find((o) => o.active)
  const hour = new Date().getHours()
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const thisMonth = d.rev[1]!.total
  const lastMonth = d.rev[0]!.total

  const remindAll = () => {
    const list = d.ending
    list.forEach((m, i) => s.sendTemplate('a_renew7', m, { silent: i === 0 ? 0 : 1 }))
    s.toast({ title: `Reminder sent to ${list.length} members`, body: 'Each got a UPI link on WhatsApp in their own language.', tone: 'ok' })
  }
  const nudgeQuiet = () => {
    d.quiet.slice(0, 12).forEach((m, i) => s.sendTemplate('a_missed', m, { silent: i === 0 ? 0 : 1 }))
    s.toast({ title: `Checked in on ${Math.min(12, d.quiet.length)} quiet members`, tone: 'ok' })
  }
  const wishAll = () => {
    d.bdays.forEach((m, i) => s.sendTemplate('a_bday', m, { silent: i === 0 ? 0 : 1 }))
    s.toast({ title: 'Birthday wishes sent', tone: 'ok' })
  }

  const tasks = [
    d.ending.length > 0 && { icon: RefreshCcw, tone: 'blaze', title: `${d.ending.length} memberships end this week`, body: `${inr(d.ending.reduce((a, m) => a + price(m.planId), 0))} in renewals. Send everyone a UPI link in one tap.`, action: <Button variant="primary" size="sm" onClick={remindAll}>Send {d.ending.length} reminders</Button> },
    d.newLeads.length > 0 && { icon: UserPlus, tone: 'hyper', title: `${d.newLeads.length} new enquiries waiting for a reply`, body: 'Most came from Instagram. Reply while they’re still keen.', action: <Link to="/admin/leads"><Button size="sm">Reply now <ArrowRight size={15} /></Button></Link> },
    d.trialsToday.length > 0 && { icon: CalendarCheck, tone: 'hyper', title: `${d.trialsToday.length} free trial${d.trialsToday.length > 1 ? 's' : ''} today`, body: d.trialsToday.map((l) => `${l.name} at ${l.trialTime}`).join(' · '), action: <Link to="/admin/leads"><Button size="sm">View</Button></Link> },
    d.broken.length > 0 && { icon: Wrench, tone: 'blaze', title: `${d.broken.length} machine${d.broken.length > 1 ? 's' : ''} reported broken`, body: d.broken.map((e) => e.issues.find((i) => !i.resolved)?.note).join(' · '), action: <Link to="/admin/equipment"><Button size="sm">Open equipment</Button></Link> },
    d.quiet.length > 0 && { icon: Moon, tone: 'warn', title: `${d.quiet.length} paid members haven’t come in 10+ days`, body: 'These are the people who quietly don’t renew. A personal check-in is the cheapest way to keep them.', action: <Button size="sm" onClick={nudgeQuiet}>Check in on them</Button> },
    d.bdays.length > 0 && { icon: Cake, tone: 'go', title: `${d.bdays.map((m) => m.name.split(' ')[0]).join(', ')}’s birthday today`, body: 'A personal WhatsApp wish from the gym. Small touches like this keep members coming back.', action: <Button size="sm" onClick={wishAll}>Send wish</Button> },
  ].filter(Boolean) as { icon: typeof Wrench; tone: string; title: string; body: string; action: React.ReactNode }[]

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
        <div>
          <p className="text-smoke">{DOW[parseDate(T).getDay()]}, {fmtDate(T, true)}</p>
          <h1 className="text-[30px] sm:text-[34px] font-semibold leading-tight">{hello}. Here’s HyperX today.</h1>
        </div>
        <p className="text-sm text-smoke">Demo data</p>
      </div>

      {/* money strip: one ruled row, not cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 rounded-[10px] border border-line bg-plate overflow-hidden">
        <Stat label="Collected today" value={inr(d.coll.total)} sub={d.coll.byMode.filter((x) => x.amount).map((x) => `${x.mode} ${inr(x.amount)}`).join(' · ') || 'No payments yet'} />
        <Stat label="This month" value={inr(thisMonth)} sub={`${thisMonth >= lastMonth ? '▲' : '▼'} ${inr(Math.abs(thisMonth - lastMonth))} vs last month`} className="border-l border-line" />
        <Stat label="Renewals at stake" value={inr(atStake)} sub={`${d.ending.length} ending · ${d.lapsed.length} lapsed`} tone="blaze" className="border-t lg:border-t-0 lg:border-l border-line" />
        <Stat label="On the floor now" value={String(d.here)} sub={`${d.visitsToday} visits today · ${d.active} active members`} className="border-l border-t lg:border-t-0 border-line" />
      </div>

      <div className="grid xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-4 mt-4">
        <Panel title="Needs you today" sub="Built automatically from renewals, enquiries, check-ins and equipment reports.">
          <ul className="divide-y divide-line">
            {tasks.map((t) => (
              <li key={t.title} className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 sm:px-5 py-4">
                <span className={cx('grid place-items-center size-10 rounded shrink-0', { blaze: 'bg-blaze/12 text-blaze', hyper: 'bg-hyper/12 text-hyper', warn: 'bg-warn/12 text-warn', go: 'bg-go/12 text-go' }[t.tone])}>
                  <t.icon size={19} strokeWidth={1.75} />
                </span>
                <div className="flex-1">
                  <p className="font-semibold">{t.title}</p>
                  <p className="text-sm text-smoke mt-0.5 line-clamp-2">{t.body}</p>
                </div>
                <div className="shrink-0">{t.action}</div>
              </li>
            ))}
            {tasks.length === 0 && <li className="px-5 py-8 text-smoke">All clear. Nothing needs you right now.</li>}
          </ul>
        </Panel>

        <div className="grid gap-4 content-start">
          {offer && (
            <Panel title={offer.title} sub={`Live on the website · ends ${fmtDate(offer.endsAt)}`} action={<Link to="/admin/offers" className="text-sm text-hyper hover:underline whitespace-nowrap">Edit</Link>}>
              <div className="px-4 sm:px-5 pb-5">
                <p className="flex items-baseline gap-2"><span className="num text-[40px] leading-none">{offer.slotsTaken}</span><span className="text-smoke">of {offer.slotsTotal} slots taken</span></p>
                <div className="mt-3 h-2 rounded-full bg-rack overflow-hidden"><div className="h-full bg-blaze rounded-full" style={{ width: `${(offer.slotsTaken / offer.slotsTotal) * 100}%` }} /></div>
                <p className="text-sm text-smoke mt-2">Sent to {offer.sentTo} people on WhatsApp</p>
              </div>
            </Panel>
          )}
          <Panel title="Google reviews" sub="Goal: 100 reviews by March" action={<Link to="/admin/reviews" className="text-sm text-hyper hover:underline whitespace-nowrap">Grow</Link>}>
            <div className="px-4 sm:px-5 pb-5">
              <p className="flex items-baseline gap-2"><span className="num text-[40px] leading-none">{s.reviewCount}</span><span className="text-smoke">reviews · 5.0★</span></p>
              <div className="mt-3 h-2 rounded-full bg-rack overflow-hidden"><div className="h-full bg-hyper rounded-full" style={{ width: `${s.reviewCount}%` }} /></div>
            </div>
          </Panel>
          <Panel title="Working for you" sub="WhatsApp automations, last 30 days" action={<Link to="/admin/messages" className="text-sm text-hyper hover:underline whitespace-nowrap">See all</Link>}>
            <div className="px-4 sm:px-5 pb-5">
              <p className="flex items-baseline gap-2"><span className="num text-[40px] leading-none">{d.msgs30}</span><span className="text-smoke">messages you didn’t have to type</span></p>
              <p className="text-sm text-smoke mt-2">About {Math.round((d.msgs30 * 1.5) / 60)} hours of front-desk phone time saved.</p>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, sub, tone, className }: { label: string; value: string; sub: string; tone?: 'blaze'; className?: string }) {
  return (
    <div className={cx('p-4 sm:p-5', className)}>
      <p className="text-sm text-smoke">{label}</p>
      <p className={cx('num text-[32px] sm:text-[40px] leading-none mt-2', tone === 'blaze' && 'text-blaze')}>{value}</p>
      <p className="text-xs sm:text-sm text-smoke mt-2 line-clamp-1">{sub}</p>
    </div>
  )
}
