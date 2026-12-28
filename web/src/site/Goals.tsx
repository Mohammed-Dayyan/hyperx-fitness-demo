import { useMemo, useState } from 'react'
import { bmi as calcBmi, bmiBand } from '../lib/format'
import { DIETS } from '../lib/seed'
import type { Goal } from '../lib/types'
import { cx } from '../components/ui'
import { scrollToJoin } from './shared'

const PATHS: Record<Goal, { name: string; line: string; plan: string[] }> = {
  loss: {
    name: 'Lose weight',
    line: 'Strength 3 days, cycling and CrossFit conditioning 2 days, and a diet you can actually follow at home.',
    plan: ['Body check and BMI on day one', 'Diet plan around your usual Indian meals, veg or non-veg', 'Weigh-in every Saturday with your trainer', 'Plan adjusted every month as you progress'],
  },
  gain: {
    name: 'Gain weight & muscle',
    line: 'Progressive overload on the basics: 8–12 reps, 4–6 sets a muscle, each muscle twice a week. Straight from our Instagram.',
    plan: ['Calorie and protein target set by your coach', 'Push / pull / legs split', 'Form corrected on every heavy set', 'Monthly measurements'],
  },
  strength: {
    name: 'Get strong',
    line: 'Squat, bench, deadlift and the accessories that make them move. Coaches who spot properly.',
    plan: ['Lift assessment in week one', 'Programmed weights, not guesswork', 'Power racks and Olympic bars', 'PRs tracked in the member app'],
  },
}

export function Goals() {
  const [h, setH] = useState('172')
  const [w, setW] = useState('')
  const [goal, setGoal] = useState<Goal | null>(null)
  const hn = Number(h)
  const wn = Number(w)
  const valid = hn >= 120 && hn <= 220 && wn >= 30 && wn <= 250
  const v = valid ? calcBmi(wn, hn) : null
  const band = v ? bmiBand(v) : null
  const suggested: Goal = v ? (v >= 23 ? 'loss' : v < 18.5 ? 'gain' : 'strength') : 'loss'
  const active = goal ?? suggested
  const diet = useMemo(() => DIETS.find((d) => d.goal === (active === 'strength' ? 'gain' : active) && d.veg), [active])
  const p = PATHS[active]

  const bandColor = band && { go: 'text-go', warn: 'text-warn', blaze: 'text-blaze', hyper: 'text-hyper' }[band.tone]
  // position on a 15–35 scale
  const pos = v ? Math.min(100, Math.max(0, ((v - 15) / 20) * 100)) : 0

  return (
    <section id="goals" className="band py-16 sm:py-24 lg:py-32">
      <div className="wrap">
        <h2 className="display text-[clamp(48px,7vw,96px)] max-w-[12ch]">Know your number. Pick your goal.</h2>
        <p className="text-smoke text-[17px] mt-5 max-w-[56ch]">Check your BMI now (we use the Asian-Indian ranges doctors here use), then book the free body assessment at the gym.</p>

        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-4 mt-12">
          {/* BMI */}
          <div className="rounded-[10px] bg-plate border border-line p-6 sm:p-8">
            <h3 className="font-semibold text-[17px]">BMI check</h3>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <label htmlFor="bmi-h" className="block">
                <span className="text-sm text-smoke">Height (cm)</span>
                <input id="bmi-h" inputMode="numeric" value={h} onChange={(e) => setH(e.target.value.replace(/\D/g, '').slice(0, 3))} className="mt-1 w-full h-14 rounded bg-rack border border-line px-3 num text-[28px] focus:border-hyper focus:outline-none" />
              </label>
              <label htmlFor="bmi-w" className="block">
                <span className="text-sm text-smoke">Weight (kg)</span>
                <input id="bmi-w" inputMode="decimal" placeholder="—" value={w} onChange={(e) => setW(e.target.value.replace(/[^\d.]/g, '').slice(0, 5))} className="mt-1 w-full h-14 rounded bg-rack border border-line px-3 num text-[28px] placeholder:text-smoke/50 focus:border-hyper focus:outline-none" />
              </label>
            </div>
            <div className="mt-7" aria-live="polite">
              {v && band ? (
                <>
                  <p className="flex items-baseline gap-3">
                    <span className="num text-[72px] leading-[0.8]">{v}</span>
                    <span className={cx('font-semibold text-lg', bandColor)}>{band.label}</span>
                  </p>
                  <div className="relative mt-5 h-2.5 rounded-full overflow-hidden flex">
                    <span className="bg-hyper/70" style={{ width: '17.5%' }} />
                    <span className="bg-go/80" style={{ width: '22.5%' }} />
                    <span className="bg-warn/80" style={{ width: '22.5%' }} />
                    <span className="bg-blaze/80 flex-1" />
                  </div>
                  <div className="relative h-0">
                    <span className="absolute -top-[15px] size-4 -ml-2 rounded-full bg-chalk border-[3px] border-iron transition-[left] duration-300" style={{ left: `${pos}%` }} />
                  </div>
                  <div className="relative h-4 text-xs text-smoke mt-2">{[[17.5, '18.5'], [40, '23'], [62.5, '27.5']].map(([l, t]) => <span key={t} className="absolute -translate-x-1/2" style={{ left: `${l}%` }}>{t}</span>)}</div>
                </>
              ) : (
                <p className="text-smoke">Enter your weight to see where you stand.</p>
              )}
            </div>
            <button
              onClick={() => scrollToJoin(active, v ?? undefined)}
              className="mt-8 w-full h-12 rounded bg-blaze text-white font-semibold hover:bg-[#ff3b4e] active:scale-[0.98] transition-[background,transform] duration-150"
            >
              Book my free body assessment
            </button>
          </div>

          {/* Goal path */}
          <div className="rounded-[10px] border border-line p-6 sm:p-8">
            <div role="tablist" aria-label="Goal" className="flex flex-wrap gap-2">
              {(Object.keys(PATHS) as Goal[]).map((g) => (
                <button key={g} role="tab" aria-selected={active === g} onClick={() => setGoal(g)} className={cx('h-11 px-4 rounded font-semibold transition-colors duration-150', active === g ? 'bg-chalk text-iron' : 'border border-line text-smoke hover:text-chalk')}>
                  {PATHS[g].name}
                  {v && !goal && g === suggested && <span className="ml-2 text-xs text-hyper">suggested</span>}
                </button>
              ))}
            </div>
            <p className="text-[19px] mt-6 max-w-[52ch] leading-relaxed">{p.line}</p>
            <div className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6 mt-8">
              <ul className="space-y-3">
                {p.plan.map((x, i) => (
                  <li key={x} className="flex gap-3"><span className="num text-hyper text-lg w-5 shrink-0">{i + 1}</span><span>{x}</span></li>
                ))}
              </ul>
              {diet && (
                <div className="rounded border border-line bg-plate p-4">
                  <p className="text-sm text-smoke">A sample day from the {diet.name.toLowerCase()} plan</p>
                  <ul className="mt-3 space-y-2.5 text-[15px]">
                    {diet.meals.slice(0, 4).map((m) => (
                      <li key={m.name}><span className="text-smoke">{m.time}</span> · {m.items}</li>
                    ))}
                  </ul>
                  <p className="text-sm mt-3"><b className="num text-lg">{diet.kcal}</b> kcal · <b className="num text-lg">{diet.protein} g</b> protein</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
