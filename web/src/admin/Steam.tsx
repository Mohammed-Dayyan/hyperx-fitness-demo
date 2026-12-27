import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { useStore } from '../lib/store'
import { addDays, fmtDate, fmtDow, today } from '../lib/date'
import { Button, DemoNote, Field, Panel, Segmented, Select, cx } from '../components/ui'
import { PageHead } from './AdminLayout'

const MORNING = ['6:30 am', '7:00 am', '7:30 am', '8:00 am']
const EVENING = ['6:30 pm', '7:00 pm', '7:30 pm', '8:00 pm']
const CAP = 2

export default function Steam() {
  const steam = useStore((s) => s.steam)
  const members = useStore((s) => s.members)
  const { bookSteam, cancelSteam, toast } = useStore.getState()
  const T = today()
  const [day, setDay] = useState(T)
  const [slot, setSlot] = useState<string | null>(null)
  const [mId, setMId] = useState('')

  const active = useMemo(() => members.filter((m) => m.endDate >= T).sort((a, b) => a.name.localeCompare(b.name)), [members, T])
  const name = (id: string) => members.find((m) => m.id === id)?.name ?? 'Member'
  const dayBookings = steam.filter((b) => b.date === day)
  const total = dayBookings.length

  const book = () => {
    if (!slot || !mId) return
    const ok = bookSteam(mId, day, slot)
    toast(ok ? { title: 'Steam slot booked', body: `${name(mId)}, ${fmtDow(day)} ${slot}`, tone: 'ok' } : { title: 'That slot is full', body: 'Pick another time.', tone: 'warn' })
    if (ok) setMId('')
  }

  const Grid = ({ label, slots }: { label: string; slots: string[] }) => (
    <div>
      <p className="text-sm font-semibold text-smoke mb-2">{label}</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {slots.map((t) => {
          const bs = dayBookings.filter((b) => b.time === t)
          const full = bs.length >= CAP
          const sel = slot === t
          return (
            <div key={t} className={cx('rounded-md border p-3 transition-colors duration-150', sel ? 'border-hyper bg-hyper/10' : 'border-line bg-rack/40')}>
              <button onClick={() => setSlot(t)} className="w-full text-left" aria-pressed={sel}>
                <span className="num text-xl block">{t}</span>
                <span className={cx('text-xs font-semibold', full ? 'text-blaze' : bs.length ? 'text-warn' : 'text-go')}>{full ? 'Full' : `${CAP - bs.length} of ${CAP} free`}</span>
              </button>
              {bs.length > 0 && (
                <ul className="mt-2 grid gap-1">
                  {bs.map((b) => (
                    <li key={b.id} className="flex items-center gap-1 text-sm">
                      <span className="flex-1 truncate">{name(b.memberId)}</span>
                      <button aria-label={`Cancel ${name(b.memberId)}`} onClick={() => { cancelSteam(b.id); toast({ title: 'Booking cancelled', tone: 'info' }) }} className="grid place-items-center size-8 rounded text-smoke hover:text-chalk hover:bg-rack"><X size={14} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )

  return (
    <>
      <PageHead title="Steam room" sub={<>30-minute slots, two people at a time. Members book from their app, so nobody waits outside the door. <DemoNote /></>} />
      <div className="mb-4 overflow-x-auto">
        <Segmented label="Day" value={day} onChange={(v) => { setDay(v); setSlot(null) }} options={[0, 1, 2].map((i) => { const d = addDays(T, i); return { value: d, label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `${fmtDow(d)} ${fmtDate(d)}` } })} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <Panel title={`${total} booking${total === 1 ? '' : 's'}`} sub={`${fmtDow(day)}, ${fmtDate(day, true)}`}>
          <div className="px-5 pb-5 grid gap-5">
            {Grid({ label: 'Morning', slots: MORNING })}
            {Grid({ label: 'Evening', slots: EVENING })}
          </div>
        </Panel>
        <Panel title="Book a slot" className="h-fit">
          <div className="px-5 pb-5 grid gap-3">
            <p className="text-sm">{slot ? <>Slot: <span className="num text-lg">{slot}</span>, {fmtDow(day)}</> : <span className="text-smoke">Tap a time on the left.</span>}</p>
            <Field label="Member" htmlFor="st-member">
              <Select id="st-member" value={mId} onChange={(e) => setMId(e.target.value)}>
                <option value="">Pick a member</option>
                {active.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </Select>
            </Field>
            <Button variant="brand" onClick={book} disabled={!slot || !mId}>Book steam slot</Button>
          </div>
        </Panel>
      </div>
    </>
  )
}
