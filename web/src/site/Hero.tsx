import { useEffect, useState } from 'react'
import { Phone, Star, Menu, X } from 'lucide-react'
import { Logo } from '../components/Logo'
import { useStore } from '../lib/store'
import { GYM } from '../lib/gym'
import { inGymNow, isOpenNow } from '../lib/selectors'
import { fmtDate } from '../lib/date'
import { TEL, WA, scrollToJoin, useOffer } from './shared'
import { cx } from '../components/ui'

const LINKS = [
  ['#plans', 'Plans'],
  ['#crowd', 'Live crowd'],
  ['#goals', 'Goals & BMI'],
  ['#coach', 'Coach'],
  ['#reviews', 'Reviews'],
  ['#visit', 'Visit'],
] as const

export function OfferStrip() {
  const o = useOffer()
  if (!o) return null
  return (
    <a href="#join" onClick={(e) => { e.preventDefault(); scrollToJoin() }} className="block bg-blaze text-white overflow-hidden">
      <div className="band wrap flex items-center justify-center gap-x-3 sm:gap-x-4 py-2 text-[14px] sm:text-[15px] whitespace-nowrap">
        <span className="display text-[17px] sm:text-[20px] leading-none">{o.title.replace(/ offer$/i, '')}<span className="hidden sm:inline"> offer</span></span>
        <span className="font-semibold">₹{o.prices.p_12m?.toLocaleString('en-IN')}<span className="sm:hidden">/yr</span><span className="hidden sm:inline"> yearly · 2 years ₹{o.prices.p_24m?.toLocaleString('en-IN')}</span></span>
        <span className="opacity-90"><b className="num text-[17px]">{o.left}</b> left<span className="hidden sm:inline"> · ends {fmtDate(o.endsAt)}</span></span>
      </div>
    </a>
  )
}

export function Nav() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={cx('sticky top-0 z-40 transition-colors duration-150', solid ? 'bg-iron/95 backdrop-blur border-b border-line' : 'bg-iron lg:bg-transparent')}>
      <div className="band wrap flex items-center justify-between h-16">
        <a href="#top" aria-label="HyperX Fitness home"><Logo /></a>
        <nav aria-label="Sections" className="hidden lg:flex items-center gap-1">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} className="px-3 h-10 inline-flex items-center rounded text-[15px] whitespace-nowrap text-smoke hover:text-chalk transition-colors duration-150">{label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={TEL} className="hidden xl:inline-flex items-center gap-2 h-10 px-3 rounded text-[15px] font-semibold whitespace-nowrap hover:bg-rack transition-colors duration-150"><Phone size={16} /> {GYM.phone}</a>
          <button onClick={() => scrollToJoin()} className="hidden sm:inline-flex items-center whitespace-nowrap h-10 px-4 rounded bg-blaze text-white font-semibold hover:bg-[#ff3b4e] transition-colors duration-150">Free trial</button>
          <button onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} className="lg:hidden grid place-items-center size-11 -mr-2">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Sections" className="lg:hidden band pb-4 bg-iron border-b border-line grid">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="h-12 flex items-center text-lg border-b border-line/60">{label}</a>
          ))}
        </nav>
      )}
    </header>
  )
}

function LiveChip({ compact = false }: { compact?: boolean }) {
  const checkins = useStore((s) => s.checkins)
  const open = isOpenNow()
  const now = open ? inGymNow(checkins).length : 0
  return (
    <a href="#crowd" className={cx('group block rounded-[10px] bg-iron/85 backdrop-blur border border-line hover:border-hyper transition-colors duration-150', compact ? 'p-3' : 'w-[280px] p-4')}>
      <p className="flex items-center gap-2 text-sm text-smoke">
        <span className={cx('size-2 rounded-full', open ? 'bg-go' : 'bg-smoke')} />
        {open ? 'Open now' : `Closed · opens ${GYM.opens}`} · closes {GYM.closes}
      </p>
      <p className="mt-1.5 flex items-baseline gap-2">
        <span className={cx('num leading-none', compact ? 'text-[34px]' : 'text-[44px]')}>{now}</span>
        <span className="text-smoke text-[15px]">on the floor right now</span>
      </p>
      {!compact && <p className="text-sm text-hyper mt-2 group-hover:underline">See the best time to come →</p>}
    </a>
  )
}

export function Hero() {
  return (
    <section id="top" className="relative lg:-mt-16 lg:pt-16 overflow-hidden">
      {/* desktop backdrop: right 58%, slanted left edge = the X slash. Blurred on purpose: it is mood, the sharp photos sit on top. */}
      <div aria-hidden className="hidden lg:block absolute inset-y-0 right-0 w-[58%] [clip-path:polygon(16%_0,100%_0,100%_100%,0_100%)] bg-hyper-deep">
        <img src="/img/floor-color.jpg" alt="" className="size-full object-cover scale-110 blur-[6px] grayscale opacity-60" />
        <div className="absolute inset-0 bg-hyper-deep mix-blend-color" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#0A0B0D_0%,rgba(10,11,13,.35)_35%,rgba(10,11,13,.2)_70%,rgba(10,11,13,.55)_100%)]" />
        <img src="/img/brand/logo-mark.webp" alt="" className="absolute right-[-6%] top-[8%] w-[70%] opacity-[0.07] grayscale" />
      </div>

      <div className="relative band wrap grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:min-h-[min(860px,88svh)] lg:items-center pt-7 pb-10 lg:py-10">
        <div>
          <a href={GYM.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[14px] sm:text-[15px] font-semibold hover:text-hyper transition-colors duration-150">
            <span className="flex text-warn">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={15} fill="currentColor" strokeWidth={0} />)}</span>
            5.0 on Google · {GYM.reviewCount} reviews
          </a>
          <h1 className="display text-[clamp(52px,14.5vw,138px)] lg:text-[clamp(60px,10.5vw,138px)] mt-3 lg:mt-4 max-w-[9ch]">
            Therapy, but make it heavy.
          </h1>
          <p className="text-[17px] sm:text-[19px] text-chalk/85 mt-4 lg:mt-6 max-w-[46ch] leading-relaxed">
            A clean, well-kept strength gym in 1st Block Jayanagar, near Madhavan Park. Trainers who fix your form. Hot showers after.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mt-6 lg:mt-8">
            <button onClick={() => scrollToJoin()} className="h-14 px-7 max-sm:w-full rounded bg-blaze text-white text-[17px] font-semibold hover:bg-[#ff3b4e] active:scale-[0.98] transition-[background,transform] duration-150">
              Claim my free trial
            </button>
            <a href={WA()} target="_blank" rel="noreferrer" className="max-sm:hidden text-[16px] font-semibold underline decoration-hyper decoration-2 underline-offset-[6px] hover:text-hyper transition-colors duration-150">
              Ask on WhatsApp
            </a>
          </div>
          <p className="sm:hidden text-sm text-smoke mt-3 text-center">Free first session · no pressure to join</p>
        </div>

        {/* mobile/tablet photo: real gym floor at its natural shape, with the live crowd on top */}
        <figure className="lg:hidden relative mt-8 overflow-hidden rounded-[10px] aspect-[4/3] sm:aspect-[16/9]">
          <img src="/img/floor-color.jpg" alt="HyperX gym floor with dumbbell racks, benches and a trainer with a member" className="size-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,11,13,0)_45%,rgba(10,11,13,.85)_100%)]" />
          <div className="absolute left-3 right-3 bottom-3"><LiveChip compact /></div>
        </figure>

        {/* desktop photos: real HyperX members at near-native size, so they stay sharp */}
        <div className="hidden lg:block relative h-[min(720px,78svh)] self-center -mr-[2vw]">
          <figure className="absolute right-0 top-0 w-[64%] aspect-[462/790] max-h-[92%] overflow-hidden rounded-[10px] ring-1 ring-white/10 shadow-[0_40px_80px_-24px_rgba(0,0,0,.9)]">
            <img src="/img/deadlift.jpg" alt="A HyperX member deadlifting a loaded barbell on the gym floor" className="size-full object-cover object-[50%_30%] grayscale contrast-[1.12]" />
            <div className="absolute inset-0 bg-hyper-deep mix-blend-color opacity-60" />
          </figure>
          <figure className="absolute left-0 top-[30%] w-[44%] aspect-[3/4] overflow-hidden rounded-[10px] ring-1 ring-white/10 shadow-[0_40px_80px_-24px_rgba(0,0,0,.9)]">
            <img src="/img/ropes.jpg" alt="A HyperX member training with battle ropes" className="size-full object-cover object-[50%_40%] grayscale contrast-[1.12]" />
            <div className="absolute inset-0 bg-hyper-deep mix-blend-color opacity-60" />
          </figure>
          <div className="absolute right-[6%] bottom-0">
            <LiveChip />
          </div>
        </div>
      </div>
    </section>
  )
}

export function ProofRow() {
  const facts = [
    { big: '5.0★', small: `${GYM.reviewCount} Google reviews, not one below five` },
    { big: '₹24.65', small: 'a day on the yearly plan' },
    { big: 'Roman', small: 'the coach members name in their reviews' },
    { big: '9 PM', small: 'closing time, so after-office sessions work' },
  ]
  return (
    <div className="border-y border-line bg-plate">
      <div className="band wrap grid grid-cols-2 lg:grid-cols-4">
        {facts.map((f, i) => (
          <div key={f.big} className={cx('py-5 sm:py-6 pr-4', i % 2 === 1 && 'pl-4 border-l border-line', i >= 2 && 'border-t lg:border-t-0 border-line', i === 2 && 'lg:pl-4 lg:border-l', i > 0 && 'lg:pl-6')}>
            <p className="num text-[30px] sm:text-[40px] leading-none">{f.big}</p>
            <p className="text-smoke text-[14px] sm:text-[15px] mt-1.5 leading-snug">{f.small}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
