import { useMemo, useState } from 'react'
import { CalendarClock, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { addDays, fmtDate, fmtDow, today } from '../lib/date'
import { Button, cx } from '../components/ui'
import { Block, COACH_ID, ME, PT_TIMES, nowHour, slotHour } from './parts/shared'

function DayPicker({ days, value, onChange, label }: { days: string[]; value: string; onChange: (d: string) => void; label: string }) {
  const T = today()
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1.5 overflow-x-auto -mx-5 px-5 pb-1">
      {days.map((d) => (
        <button
          key={d}
          role="radio"
          aria-checked={value === d}
          onClick={() => onChange(d)}
          className={cx('shrink-0 w-[58px] h-16 rounded border flex flex-col items-center justify-center transition-colors duration-150', value === d ? 'bg-chalk border-chalk text-iron' : 'border-line text-smoke hover:text-chalk')}
        >
          <span className="text-[11px] font-semibold">{d === T ? 'Today' : fmtDow(d)}</span>
          <span className="num text-xl leading-none mt-0.5">{Number(d.slice(8))}</span>
        </button>
      ))}
    </div>
  )
}

export default function MBook() {
  const pt = useStore((s) => s.pt)
  const addPT = useStore((s) => s.addPTSession)
  const toast = useStore((s) => s.toast)

  const T = today()
  const ptDays = useMemo(() => Array.from({ length: 6 }, (_, i) => addDays(T, i)), [T])
  const [ptDay, setPtDay] = useState(T)
  const [ptTime, setPtTime] = useState<string | null>(null)

  const past = (d: string, t: string) => d === T && slotHour(t) <= nowHour()
  const coachBusy = (d: string, t: string) => pt.some((p) => p.trainerId === COACH_ID && p.date === d && p.time === t)

  const upcomingPT = useMemo(
    () => pt.filter((p) => p.memberId === ME && !p.done && p.date >= T && !(p.date === T && slotHour(p.time) < nowHour())).sort((a, b) => a.date.localeCompare(b.date) || slotHour(a.time) - slotHour(b.time)),
    [pt, T],
  )

  const requestPT = () => {
    if (!ptTime) return
    addPT(COACH_ID, ME, ptDay, ptTime)
    toast({ title: 'Session booked with Coach Roman', body: `${ptDay === T ? 'Today' : `${fmtDow(ptDay)} ${fmtDate(ptDay)}`}, ${ptTime}. He gets a WhatsApp alert.`, tone: 'ok' })
    setPtTime(null)
  }
  // No store action for cancelling a PT session: remove it locally.
  const cancelPT = (id: string) => {
    useStore.setState((s) => ({ pt: s.pt.filter((p) => p.id !== id) }))
    toast({ title: 'Session cancelled', body: 'Coach Roman has been told.', tone: 'info' })
  }

  return (
    <div>
      <h1 className="display text-[40px] mt-2">Book a session</h1>

      <section className="mt-4">
        <p className="text-sm text-smoke mb-3">One-on-one with Coach Roman Shiva. Included in your PT plan.</p>
        <DayPicker label="Session day" days={ptDays} value={ptDay} onChange={(d) => { setPtDay(d); setPtTime(null) }} />
        <div role="radiogroup" aria-label="Session time" className="grid grid-cols-3 gap-2 mt-3">
          {PT_TIMES.map((t) => {
            const off = past(ptDay, t) || coachBusy(ptDay, t)
            return (
              <button
                key={t}
                role="radio"
                aria-checked={ptTime === t}
                disabled={off}
                onClick={() => setPtTime(t)}
                className={cx('h-11 rounded border text-sm font-semibold transition-colors duration-150 disabled:opacity-35 disabled:line-through', ptTime === t ? 'bg-hyper border-hyper text-iron' : 'border-line hover:border-smoke')}
              >
                {t}
              </button>
            )
          })}
        </div>
        <p className="text-xs text-smoke mt-2">Crossed-out times are taken or already past.</p>
        <Button variant="primary" className="w-full mt-4" disabled={!ptTime} onClick={requestPT}>
          {ptTime ? `Book ${ptTime} with Coach Roman` : 'Pick a time'}
        </Button>
      </section>

      <Block title="Your bookings">
        {upcomingPT.length === 0 ? (
          <p className="text-sm text-smoke">Nothing booked yet.</p>
        ) : (
          <ul className="rounded-[10px] border border-line bg-plate divide-y divide-line">
            {upcomingPT.slice(0, 4).map((p) => (
              <li key={p.id} className="flex items-center gap-3 pl-4 pr-1 py-2">
                <CalendarClock size={18} className="text-hyper shrink-0" />
                <span className="flex-1">
                  <span className="block text-sm font-semibold">Coach Roman · {p.time}</span>
                  <span className="block text-xs text-smoke">{p.date === T ? 'Today' : `${fmtDow(p.date)}, ${fmtDate(p.date)}`}</span>
                </span>
                <button onClick={() => cancelPT(p.id)} aria-label="Cancel coach session" className="grid place-items-center size-11 text-smoke hover:text-blaze"><X size={18} /></button>
              </li>
            ))}
          </ul>
        )}
      </Block>
    </div>
  )
}
