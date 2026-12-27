import { useEffect, useState } from 'react'
import { Check, GlassWater } from 'lucide-react'
import { DIETS } from '../lib/seed'
import { today } from '../lib/date'
import { cx } from '../components/ui'
import { Block, nowHour, slotHour, useMe } from './parts/shared'

const GLASSES = 8

/** Small per-day tick state kept on this device only. */
function useDaily<T>(key: string, init: T): [T, (v: T) => void] {
  const k = `hx-member-${key}-${today()}`
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(k)
      return raw ? (JSON.parse(raw) as T) : init
    } catch {
      return init
    }
  })
  useEffect(() => {
    try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage full or blocked: keep in memory */ }
  }, [k, v])
  return [v, setV]
}

export default function MDiet() {
  const me = useMe()
  const diet = DIETS.find((d) => d.id === me?.dietId) ?? DIETS[1]!
  const [eaten, setEaten] = useDaily<number[]>('meals', [])
  const [water, setWater] = useDaily<number>('water', 0)

  const toggle = (i: number) => setEaten(eaten.includes(i) ? eaten.filter((x) => x !== i) : [...eaten, i])
  const share = eaten.length / diet.meals.length
  const h = nowHour()
  const nextIdx = diet.meals.findIndex((m, i) => !eaten.includes(i) && slotHour(m.time) >= h - 1)

  return (
    <div>
      <p className="text-smoke mt-2">{diet.veg ? 'Vegetarian' : 'Non-vegetarian'} · {diet.goal === 'loss' ? 'fat loss' : 'muscle gain'}</p>
      <h1 className="display text-[40px] mt-0.5">Your diet plan</h1>
      <p className="text-sm text-smoke mt-1">Set by Coach Roman Shiva for your goal. Message him on WhatsApp to change it.</p>

      <div className="mt-5 grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-4 items-end">
        <div>
          <p className="num text-[44px] leading-none">{Math.round(diet.kcal * share).toLocaleString('en-IN')}<span className="text-lg text-smoke"> / {diet.kcal.toLocaleString('en-IN')}</span></p>
          <p className="text-xs text-smoke mt-1">kcal today</p>
        </div>
        <div>
          <p className="num text-[28px] leading-none text-hyper">{Math.round(diet.protein * share)}<span className="text-base text-smoke"> / {diet.protein} g</span></p>
          <p className="text-xs text-smoke mt-1">protein</p>
        </div>
      </div>
      <div className="mt-3 h-2 rounded-full bg-rack overflow-hidden" aria-hidden="true">
        <div className="h-full bg-hyper transition-[width] duration-150" style={{ width: `${share * 100}%` }} />
      </div>

      <Block title="Today’s meals" aside={`${eaten.length} of ${diet.meals.length} done`}>
        <ol className="relative">
          {diet.meals.map((m, i) => {
            const done = eaten.includes(i)
            const next = i === nextIdx
            return (
              <li key={m.name} className="relative flex gap-3 pb-4 last:pb-0">
                {i < diet.meals.length - 1 && <span className="absolute left-[21px] top-11 bottom-0 w-px bg-line" aria-hidden="true" />}
                <button
                  onClick={() => toggle(i)}
                  aria-pressed={done}
                  aria-label={`${m.name} eaten`}
                  className={cx('relative z-[1] grid place-items-center size-11 rounded-full border shrink-0 transition-colors duration-150', done ? 'bg-go border-go text-iron' : next ? 'border-hyper text-hyper bg-iron' : 'border-line text-smoke bg-iron')}
                >
                  <Check size={18} />
                </button>
                <div className={cx('flex-1 pt-1', done && 'opacity-60')}>
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold">{m.name}</span>
                    <span className={cx('text-sm', next ? 'text-hyper font-semibold' : 'text-smoke')}>{next ? `Next · ${m.time}` : m.time}</span>
                  </p>
                  <p className="text-sm text-smoke mt-0.5">{m.items}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </Block>

      <Block title="Water" aside={`${(water * 0.25).toFixed(water % 4 ? 2 : 1)} of ${GLASSES * 0.25} L`}>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Glasses of water">
          {Array.from({ length: GLASSES }, (_, i) => {
            const full = i < water
            return (
              <button
                key={i}
                onClick={() => setWater(full && i === water - 1 ? i : i + 1)}
                aria-label={`${i + 1} glass${i ? 'es' : ''}`}
                aria-pressed={full}
                className={cx('grid place-items-center w-[38px] h-11 rounded border transition-colors duration-150', full ? 'bg-hyper/15 border-hyper text-hyper' : 'border-line text-smoke hover:text-chalk')}
              >
                <GlassWater size={18} />
              </button>
            )
          })}
        </div>
        <p className="text-xs text-smoke mt-2">250 ml per glass. Tap the last full glass to undo.</p>
      </Block>
    </div>
  )
}
