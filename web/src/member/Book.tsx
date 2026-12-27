import { useMemo, useState } from 'react'
import { CalendarClock, Flame, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { addDays, fmtDate, fmtDow, today } from '../lib/date'
import { Button, Segmented, cx } from '../components/ui'
import { Block, COACH_ID, ME, PT_TIMES, STEAM_CAP, STEAM_TIMES, nowHour, slotHour } from './parts/shared'

type Tab = 'coach' | 'steam'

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
  const steam = useStore((s) => s.steam)
  const addPT = useStore((s) => s.addPTSession)
  const bookSteam = useStore((s) => s.bookSteam)
  const cancelSteam = useStore((s) => s.cancelSteam)
  const toast = useStore((s) => s.toast)

  const T = today()
  const [tab, setTab] = useState<Tab>('coach')
  const ptDays = useMemo(() => Array.from({ length: 6 }, (_, i) => addDays(T, i)), [T])
  const steamDays = useMemo(() => Array.from({ length: 3 }, (_, i) => addDays(T, i)), [T])
  const [ptDay, setPtDay] = useState(T)
  const [steamDay, setSteamDay] = useState(T)
  const [ptTime, setPtTime] = useState<string | null>(null)
  const [steamTime, setSteamTime] = useState<string | null>(null)

  const past = (d: string, t: string) => d === T && slotHour(t) <= nowHour()
  const coachBusy = (d: string, t: string) => pt.some((p) => p.trainerId === COACH_ID && p.date === d && p.time === t)
  const steamTaken = (d: string, t: string) => steam.filter((b) => b.date === d && b.time === t).length
  const mineSteam = (d: string, t: string) => steam.some((b) => b.memberId === ME && b.date === d && b.time === t)

  const upcomingPT = useMemo(
    () => pt.filter((p) => p.memberId === ME && !p.done && p.date >= T && !(p.date === T && slotHour(p.time) < nowHour())).sort((a, b) => a.date.localeCompare(b.date) || slotHour(a.time) - slotHour(b.time)),
    [pt, T],
  )
  const upcomingSteam = useMemo(
    () => steam.filter((b) => b.memberId === ME && b.date >= T && !(b.date === T && slotHour(b.time) < nowHour())).sort((a, b) => a.date.localeCompare(b.date) || slotHour(a.time) - slotHour(b.time)),
    [steam, T],
  )

  const requestPT = () => {
    if (!ptTime) return
    addPT(COACH_ID, ME, ptDay, ptTime)
    toast({ title: 'Session booked with Coach Roman', body: `${ptDay === T ? 'Today' : `${fmtDow(ptDay)} ${fmtDate(ptDay)}`}, ${ptTime}. He gets a WhatsApp alert.`, tone: 'ok' })
    setPtTime(null)
  }
  const reserveSteam = () => {
    if (!steamTime) return
    const ok = bookSteam(ME, steamDay, steamTime)
    if (ok) toast({ title: 'Steam room booked', body: `${steamDay === T ? 'Today' : `${fmtDow(steamDay)} ${fmtDate(steamDay)}`}, ${steamTime}. 30 minutes.`, tone: 'ok' })
    else toast({ title: 'That slot just filled up', body: 'Pick another time.', tone: 'warn' })
    setSteamTime(null)
  }
  // No store action for cancelling a PT session: remove it locally.
  const cancelPT = (id: string) => {
    useStore.setState((s) => ({ pt: s.pt.filter((p) => p.id !== id) }))
    toast({ title: 'Session cancelled', body: 'Coach Roman has been told.', tone: 'info' })
  }

  return (
    <div>
      <h1 className="display text-[40px] mt-2">Book</h1>
      <div className="mt-3">
        <Segmented<Tab> label="What to book" value={tab} onChange={setTab} options={[{ value: 'coach', label: 'Coach session' }, { value: 'steam', label: 'Steam room' }]} />
      </div>

      {tab === 'coach' ? (
        <section className="mt-5">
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
      ) : (
        <section className="mt-5">
          <p className="text-sm text-smoke mb-3">30-minute slots, {STEAM_CAP} people at a time. Free with your membership.</p>
          <DayPicker label="Steam day" days={steamDays} value={steamDay} onChange={(d) => { setSteamDay(d); setSteamTime(null) }} />
          <ul role="radiogroup" aria-label="Steam slot" className="mt-3 grid grid-cols-2 gap-2">
            {STEAM_TIMES.map((t) => {
              const n = steamTaken(steamDay, t)
              const mine = mineSteam(steamDay, t)
              const full = n >= STEAM_CAP
              const off = past(steamDay, t) || full || mine
              return (
                <li key={t}>
                  <button
                    role="radio"
                    aria-checked={steamTime === t}
                    disabled={off}
                    onClick={() => setSteamTime(t)}
                    className={cx('w-full h-14 rounded border px-3 flex items-center justify-between transition-colors duration-150 disabled:opacity-40', steamTime === t ? 'bg-hyper border-hyper text-iron' : 'border-line hover:border-smoke')}
                  >
                    <span className="font-semibold text-sm">{t}</span>
                    <span className={cx('text-xs', steamTime === t ? 'text-iron/70' : 'text-smoke')}>{mine ? 'Yours' : full ? 'Full' : `${STEAM_CAP - n} free`}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <Button variant="primary" className="w-full mt-4" disabled={!steamTime} onClick={reserveSteam}>
            {steamTime ? `Book steam at ${steamTime}` : 'Pick a slot'}
          </Button>
        </section>
      )}

      <Block title="Your bookings">
        {upcomingPT.length + upcomingSteam.length === 0 ? (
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
            {upcomingSteam.map((b) => (
              <li key={b.id} className="flex items-center gap-3 pl-4 pr-1 py-2">
                <Flame size={18} className="text-warn shrink-0" />
                <span className="flex-1">
                  <span className="block text-sm font-semibold">Steam room · {b.time}</span>
                  <span className="block text-xs text-smoke">{b.date === T ? 'Today' : `${fmtDow(b.date)}, ${fmtDate(b.date)}`}</span>
                </span>
                <button onClick={() => { cancelSteam(b.id); toast({ title: 'Steam slot released', tone: 'info' }) }} aria-label="Cancel steam booking" className="grid place-items-center size-11 text-smoke hover:text-blaze"><X size={18} /></button>
              </li>
            ))}
          </ul>
        )}
      </Block>
    </div>
  )
}
