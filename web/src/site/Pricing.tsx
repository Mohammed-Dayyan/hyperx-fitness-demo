import { Check } from 'lucide-react'
import { useStore } from '../lib/store'
import { GYM } from '../lib/gym'
import { scrollToJoin, useOffer } from './shared'

const perDay = (price: number, months: number) => (price / (months === 24 ? 730 : months === 12 ? 365 : months * 30.4)).toFixed(2)

export function Pricing() {
  const plans = useStore((s) => s.plans)
  const o = useOffer()
  const yearly = o?.prices.p_12m ?? plans.find((p) => p.id === 'p_12m')!.price
  const two = o?.prices.p_24m ?? plans.find((p) => p.id === 'p_24m')!.price
  const short = plans.filter((p) => p.months < 12)

  return (
    <section id="plans" className="band py-16 sm:py-24 lg:py-32">
      <div className="wrap">
        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16 items-end">
          <div>
            <h2 className="display text-[clamp(52px,8vw,112px)]">Under ₹25 a day.</h2>
          </div>
          <p className="text-smoke text-[18px] max-w-[52ch] lg:pb-3">
            One price covers the gym floor, CrossFit corner, cycling, steam, showers, a BMI check and a diet plan written for your goal. No hidden “registration fee”.
          </p>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-4 mt-14">
          {/* Yearly: the hero plan */}
          <article className="relative overflow-hidden rounded-[10px] bg-chalk text-iron p-6 sm:p-9">
            <div className="relative flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-[22px] font-semibold">Yearly</h3>
                <p className="text-iron/65">Most members pick this one</p>
              </div>
              {o && <span className="inline-flex items-center rounded bg-blaze text-white px-2.5 py-1 text-sm font-semibold">{o.title} · {o.left} slots left</span>}
            </div>
            <p className="relative mt-8 flex items-baseline gap-3 flex-wrap">
              <span className="num text-[clamp(72px,11vw,132px)] leading-[0.85]">₹{yearly.toLocaleString('en-IN')}</span>
              <span className="text-iron/65 text-lg">for 12 months</span>
            </p>
            <p className="relative mt-5 text-[19px]">
              That’s <b className="num text-[26px]">₹{perDay(yearly, 12)}</b> a day. Less than a filter coffee.
            </p>
            <button onClick={() => scrollToJoin()} className="relative mt-8 h-13 px-6 rounded bg-blaze text-white font-semibold text-[16px] hover:bg-[#ff3b4e] active:scale-[0.98] transition-[background,transform] duration-150">
              Start with a free trial
            </button>
          </article>

          {/* 2 years */}
          <article className="rounded-[10px] border border-line bg-plate p-6 sm:p-9 flex flex-col">
            <h3 className="text-[22px] font-semibold">2 years</h3>
            <p className="text-smoke">For the ones who already know</p>
            <p className="mt-8 flex items-baseline gap-3 flex-wrap">
              <span className="num text-[clamp(56px,7vw,88px)] leading-[0.85]">₹{two.toLocaleString('en-IN')}</span>
            </p>
            <p className="mt-5 text-[18px]"><b className="num text-[24px] text-hyper">₹{perDay(two, 24)}</b> a day. You save ₹{(yearly * 2 - two).toLocaleString('en-IN')} against two yearly plans.</p>
            <div className="mt-auto pt-8">
              <button onClick={() => scrollToJoin()} className="h-12 px-5 rounded border border-line hover:border-chalk font-semibold transition-colors duration-150">Ask about the 2-year plan</button>
            </div>
          </article>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-4 mt-4">
          <div className="rounded-[10px] border border-line p-6 sm:p-8">
            <h3 className="font-semibold text-[17px]">Every plan includes</h3>
            <ul className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-3">
              {GYM.facilities.map((f) => (
                <li key={f} className="flex items-center gap-3 text-[16px]"><Check size={18} className="text-hyper shrink-0" strokeWidth={2.25} />{f}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-[10px] border border-line p-6 sm:p-8">
            <h3 className="font-semibold text-[17px]">Shorter plans</h3>
            <ul className="mt-3 divide-y divide-line">
              {short.map((p) => (
                <li key={p.id} className="flex items-baseline justify-between py-3">
                  <span>{p.name}</span>
                  <span className="num text-[22px]">₹{p.price.toLocaleString('en-IN')}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-smoke mt-3">Sample prices for the demo. Yearly and 2-year prices are from HyperX’s own offer poster.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
