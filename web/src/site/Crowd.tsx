import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { GYM } from '../lib/gym'
import { busyByHour, crowdLevel, hourLabel, inGymNow, isOpenNow } from '../lib/selectors'
import { cx } from '../components/ui'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Live crowd meter, fed by the front-desk check-ins in the owner app. */
export function Crowd() {
  const checkins = useStore((s) => s.checkins)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 60000)
    return () => clearInterval(t)
  }, [])
  const nowD = new Date()
  const [day, setDay] = useState(nowD.getDay())
  const open = isOpenNow(nowD)
  const here = open ? inGymNow(checkins).length : 0
  const level = crowdLevel(here)
  // blend the weekday with the overall pattern so 4 weeks of data reads smoothly
  const hours = useMemo(() => {
    const d = busyByHour(checkins, day)
    const all = busyByHour(checkins)
    return d.map((h, i) => ({ ...h, avg: Math.round((h.avg * 0.45 + all[i]!.avg * 0.55) * 10) / 10 }))
  }, [checkins, day, tick])
  const max = Math.max(...hours.map((h) => h.avg), 1)
  const curHour = nowD.getHours()
  const isToday = day === nowD.getDay()

  // quietest 2-hour window with the gym open
  const quiet = useMemo(() => {
    let best = { i: 0, v: Infinity }
    for (let i = 0; i < hours.length - 1; i++) {
      const v = hours[i]!.avg + hours[i + 1]!.avg
      if (v < best.v) best = { i, v }
    }
    return hours[best.i] && hours[best.i + 1] ? `${hours[best.i]!.label}–${hourLabel(hours[best.i]!.hour + 2)}` : ''
  }, [hours])

  const toneBg = { go: 'bg-go', warn: 'bg-warn', blaze: 'bg-blaze' }[level.tone]

  return (
    <section id="crowd" className="band py-16 sm:py-24 lg:py-32 bg-plate cut-t -mt-[6vw] pt-[calc(6vw+64px)] lg:pt-[calc(6vw+96px)]">
      <div className="wrap grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-16">
        <div>
          <h2 className="display text-[clamp(48px,7vw,96px)]">How busy is it right now?</h2>
          <p className="text-smoke text-[17px] mt-5 max-w-[46ch]">
            Every check-in at the front desk updates this meter. Pick a quiet hour and never wait for a bench.
          </p>

          <div className="mt-10 rounded-[10px] border border-line bg-iron p-6">
            <p className="flex items-center gap-2 text-sm text-smoke">
              <span className={cx('size-2 rounded-full', open ? 'bg-go' : 'bg-smoke')} />
              {open ? 'Live now' : `Closed now · opens ${GYM.opens}`}
            </p>
            <p className="mt-3 flex items-baseline gap-3">
              <span className="num text-[88px] leading-[0.8]">{here}</span>
              <span className="text-smoke text-lg">people on the floor</span>
            </p>
            <div className="mt-5 h-3 rounded-full bg-rack overflow-hidden" role="meter" aria-valuemin={0} aria-valuemax={40} aria-valuenow={here} aria-label="Crowd level">
              <div className={cx('h-full rounded-full transition-[width] duration-300', toneBg)} style={{ width: `${Math.max(3, level.pct * 100)}%` }} />
            </div>
            <p className="mt-3 font-semibold">{open ? level.label : 'Doors open at ' + GYM.opens + '.'}</p>
            {quiet && <p className="text-smoke text-sm mt-1">Quietest window {isToday ? 'today' : `on ${DAYS[day]}`}: <b className="text-chalk">{quiet}</b></p>}
          </div>
        </div>

        <div className="lg:pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-semibold text-[17px]">Usual crowd by hour</h3>
            <div role="tablist" aria-label="Day of week" className="flex gap-1">
              {DAYS.map((d, i) => (
                <button key={d} role="tab" aria-selected={day === i} onClick={() => setDay(i)} className={cx('h-9 w-11 rounded text-sm font-semibold transition-colors duration-150', day === i ? 'bg-chalk text-iron' : 'text-smoke hover:text-chalk hover:bg-rack')}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6 flex items-end gap-[3px] sm:gap-1.5 h-[280px]" aria-label={`Average people per hour on ${DAYS[day]}`}>
            {hours.map((h) => {
              const now = isToday && h.hour === curHour
              return (
                <div key={h.hour} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                  <div
                    title={`${h.label}: about ${h.avg} check-ins`}
                    className={cx('w-full rounded-t-[3px] transition-[height] duration-300', now ? 'bg-blaze' : h.avg / max > 0.7 ? 'bg-hyper' : 'bg-hyper/45')}
                    style={{ height: `${Math.max(2, (h.avg / max) * 100)}%` }}
                  />
                  <span className={cx('text-[11px] sm:text-xs whitespace-nowrap', now ? 'text-blaze font-semibold' : 'text-smoke', h.hour % 2 === 1 && 'max-sm:invisible')}>{h.label}</span>
                </div>
              )
            })}
          </div>
          <p className="text-xs text-smoke mt-4">Average over the last 4 weeks of check-ins. {isToday && open && <span className="text-blaze font-semibold">Red bar = now.</span>} Demo data.</p>
        </div>
      </div>
    </section>
  )
}
