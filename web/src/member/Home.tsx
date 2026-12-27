import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ScanLine, CalendarClock, ChevronRight, Users } from 'lucide-react'
import { useStore } from '../lib/store'
import { addDays, daysFromToday, fmtDate, fmtDow, fmtTime, parseDate, today, toISODate } from '../lib/date'
import { busyByHour, crowdLevel, inGymNow, isOpenNow, streak } from '../lib/selectors'
import { inr } from '../lib/format'
import { GYM } from '../lib/gym'
import { Button, cx } from '../components/ui'
import { EntryPass } from './parts/EntryPass'
import { Block, ME, nowHour, slotHour, useMe } from './parts/shared'

export default function MHome() {
  const me = useMe()
  const plans = useStore((s) => s.plans)
  const checkins = useStore((s) => s.checkins)
  const pt = useStore((s) => s.pt)
  const staff = useStore((s) => s.staff)
  const offers = useStore((s) => s.offers)
  const checkIn = useStore((s) => s.checkIn)
  const toast = useStore((s) => s.toast)

  const T = today()
  const mine = useMemo(() => checkins.filter((c) => c.memberId === ME), [checkins])
  const todayCheckin = useMemo(() => [...mine].reverse().find((c) => toISODate(new Date(c.ts)) === T), [mine, T])
  const days = useMemo(() => new Set(mine.map((c) => toISODate(new Date(c.ts)))), [mine])
  const run = useMemo(() => streak(checkins, ME), [checkins])

  const week = useMemo(() => {
    const dow = parseDate(T).getDay()
    const monday = addDays(T, -((dow + 6) % 7))
    return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  }, [T])
  const weekCount = week.filter((d) => days.has(d)).length

  const open = isOpenNow()
  const here = inGymNow(checkins).length
  const level = crowdLevel(here)
  const best = useMemo(() => {
    const rows = busyByHour(checkins, parseDate(T).getDay()).filter((r) => r.hour > nowHour())
    if (!rows.length) return null
    return rows.reduce((a, b) => (b.avg < a.avg ? b : a))
  }, [checkins, T])

  const nextPT = useMemo(
    () =>
      pt
        .filter((p) => p.memberId === ME && !p.done && p.date >= T && !(p.date === T && slotHour(p.time) < nowHour()))
        .sort((a, b) => a.date.localeCompare(b.date) || slotHour(a.time) - slotHour(b.time))[0],
    [pt, T],
  )
  const coach = staff.find((s) => s.id === (nextPT?.trainerId ?? me?.trainerId))

  if (!me) return <p className="mt-10 text-smoke">Member not found. Reset the demo from the owner app.</p>
  const plan = plans.find((p) => p.id === me.planId)
  const left = daysFromToday(me.endDate)
  const total = (plan?.months ?? 12) * 30.4
  const usedPct = Math.min(1, Math.max(0, 1 - left / total))
  const offer = offers.find((o) => o.active)
  const renewPrice = offer?.prices[me.planId] ?? plan?.price ?? 0
  const first = me.name.split(' ')[0]

  const onCheckIn = () => {
    checkIn(ME, 'QR')
    toast({ title: `Checked in, ${first}`, body: run > 0 ? `That’s day ${run + 1} of your streak.` : 'Have a strong session.', tone: 'ok' })
  }

  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div>
      <p className="text-smoke mt-2">{greet},</p>
      <h1 className="display text-[44px] mt-0.5">{first}</h1>

      {/* Membership + entry pass */}
      <section className="mt-5 rounded-[10px] border border-line bg-plate overflow-hidden">
        <div className="flex gap-4 p-4">
          <div className="flex-1">
            <p className="text-xs text-smoke">{plan?.name} membership</p>
            <p className="num text-[34px] leading-none mt-1.5">{left}<span className="text-base text-smoke ml-1">days left</span></p>
            <p className="text-sm text-smoke mt-1.5">Valid till {fmtDate(me.endDate, true)}</p>
            <div className="mt-3 h-1.5 rounded-full bg-rack overflow-hidden" aria-hidden="true">
              <div className="h-full bg-hyper" style={{ width: `${usedPct * 100}%` }} />
            </div>
          </div>
          <div className="text-center shrink-0">
            <EntryPass seed={me.id + T} size={104} />
            <p className="text-[11px] text-smoke mt-1">Entry pass</p>
          </div>
        </div>
        <div className="px-4 pb-4">
          {todayCheckin ? (
            <p className="flex items-center gap-2 h-11 px-3 rounded bg-go/10 text-go text-sm font-semibold">
              <ScanLine size={18} /> Checked in at {fmtTime(todayCheckin.ts)}
            </p>
          ) : (
            <Button variant="primary" size="md" className="w-full" onClick={onCheckIn} disabled={!open}>
              <ScanLine size={18} /> {open ? 'Check in now' : `Opens at ${GYM.opens}`}
            </Button>
          )}
        </div>
      </section>

      {/* Streak + week */}
      <Block title="This week" aside={`${weekCount} of 6 sessions`}>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="num text-[40px] leading-none text-hyper">{run}</p>
            <p className="text-xs text-smoke mt-1">day streak · Sundays don’t count</p>
          </div>
          <ol className="flex gap-1.5" aria-label="Sessions this week">
            {week.map((d) => {
              const hit = days.has(d)
              const isToday = d === T
              return (
                <li key={d} className="flex flex-col items-center gap-1">
                  <span className={cx('size-7 rounded-full grid place-items-center', hit ? 'bg-hyper' : 'bg-rack', isToday && !hit && 'ring-1 ring-smoke')} aria-label={`${fmtDow(d)} ${hit ? 'trained' : 'no session'}`} />
                  <span className={cx('text-[11px]', isToday ? 'text-chalk font-semibold' : 'text-smoke')}>{fmtDow(d).slice(0, 1)}</span>
                </li>
              )
            })}
          </ol>
        </div>
      </Block>

      {/* Crowd */}
      <Block title="At the gym right now">
        <div className="rounded-[10px] border border-line bg-plate p-4">
          {open ? (
            <>
              <div className="flex items-center gap-3">
                <Users size={20} className="text-smoke" />
                <p className="num text-[28px] leading-none">{here}</p>
                <p className="text-sm text-smoke flex-1">people training</p>
              </div>
              <div className="mt-3 h-2 rounded-full bg-rack overflow-hidden" aria-hidden="true">
                <div className={cx('h-full', level.tone === 'go' ? 'bg-go' : level.tone === 'warn' ? 'bg-warn' : 'bg-blaze')} style={{ width: `${Math.max(6, level.pct * 100)}%` }} />
              </div>
              <p className="text-sm mt-2">{level.label}</p>
            </>
          ) : (
            <p className="text-sm">Closed now. Opens {GYM.opens}, closes {GYM.closes}.</p>
          )}
          {best && (
            <p className="text-sm text-smoke mt-2 pt-2 border-t border-line">
              Quietest later today: <span className="text-chalk font-semibold">{best.label}</span>
            </p>
          )}
        </div>
      </Block>

      {/* Next PT */}
      <Block title="Next coach session">
        {nextPT ? (
          <Link to="/app/book" className="flex items-center gap-3 rounded-[10px] border border-line bg-plate p-4 hover:border-smoke/60 transition-colors duration-150">
            <CalendarClock size={22} className="text-hyper shrink-0" />
            <div className="flex-1">
              <p className="font-semibold">{nextPT.date === T ? 'Today' : `${fmtDow(nextPT.date)}, ${fmtDate(nextPT.date)}`} · {nextPT.time}</p>
              <p className="text-sm text-smoke">with Coach {coach?.name ?? 'Roman Shiva'}</p>
            </div>
            <ChevronRight size={18} className="text-smoke" />
          </Link>
        ) : (
          <Link to="/app/book" className="flex items-center justify-between h-12 px-4 rounded-[10px] border border-line text-sm hover:bg-rack">
            No session booked. Book one with Coach Roman <ChevronRight size={18} className="text-smoke" />
          </Link>
        )}
      </Block>

      {left <= 30 && (
        <Block>
          <div className="rounded-[10px] border border-warn/40 bg-warn/10 p-4">
            <p className="font-semibold">Your plan ends in {left} days</p>
            <p className="text-sm text-smoke mt-1">
              Renew now at {inr(renewPrice)}{offer ? ` with the ${offer.title}` : ''} and your streak carries on.
            </p>
          </div>
        </Block>
      )}

      <p className="text-xs text-smoke mt-8">HyperX Fitness · {GYM.address}</p>
    </div>
  )
}
