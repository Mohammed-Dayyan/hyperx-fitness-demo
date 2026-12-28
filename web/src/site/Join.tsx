import { useEffect, useState, type FormEvent } from 'react'
import { MapPin, Phone, AtSign, MessageCircle, Clock } from 'lucide-react'
import { useStore } from '../lib/store'
import { GYM } from '../lib/gym'
import { addDays, fmtDate, fmtDow, today } from '../lib/date'
import type { Goal } from '../lib/types'
import { Bubble } from '../components/Overlays'
import { cx } from '../components/ui'
import { IG, TEL, WA, useOffer } from './shared'

const TIMES = ['6:00 am', '7:00 am', '8:00 am', '11:00 am', '6:00 pm', '7:00 pm', '8:00 pm']
const NAME_RE = /^[\p{L} .'-]{2,60}$/u
const PHONE_RE = /^[6-9]\d{9}$/

export function Join() {
  const addLead = useStore((s) => s.addLead)
  const o = useOffer()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [goal, setGoal] = useState<Goal>('loss')
  const [day, setDay] = useState(addDays(today(), 1))
  const [time, setTime] = useState('7:00 am')
  const [bmi, setBmi] = useState<number | undefined>()
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})
  const [doneId, setDoneId] = useState<string | null>(null)
  const confirmation = useStore((s) => (doneId ? s.messages.find((m) => m.toId === doneId) : undefined))

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ goal?: Goal; bmi?: number }>).detail
      if (d?.goal) setGoal(d.goal)
      if (d?.bmi) setBmi(d.bmi)
    }
    window.addEventListener('hx:join', on)
    return () => window.removeEventListener('hx:join', on)
  }, [])

  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const p = phone.replace(/\D/g, '').slice(-10)
    const errs: typeof errors = {}
    if (!NAME_RE.test(name.trim())) errs.name = 'Please enter your name (letters only).'
    if (!PHONE_RE.test(p)) errs.phone = 'Enter a 10-digit mobile number.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const lead = addLead({ name: name.trim(), phone: p, goal, source: 'Website', trialDate: day, trialTime: time, bmi, note: bmi ? `BMI ${bmi} from website check` : undefined })
    setDoneId(lead.id)
  }

  return (
    <section id="join" className="relative band py-16 sm:py-24 lg:py-32 overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <img src="/img/floor-gray.jpg" alt="" className="size-full object-cover photo-tint opacity-25" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#0A0B0D,rgba(10,11,13,.82)_30%,#0A0B0D)]" />
      </div>
      <div className="wrap grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-16">
        <div>
          <h2 className="display text-[clamp(52px,8vw,112px)]">First session is on us.</h2>
          <p className="text-[18px] text-chalk/85 mt-6 max-w-[42ch]">Pick a time, come in, train with a coach. If you like it, join. If you don’t, no follow-up calls every day. Promise.</p>
          {o && (
            <div className="mt-10 inline-flex items-stretch rounded-[10px] overflow-hidden border border-blaze/40">
              <span className="bg-blaze px-4 grid place-items-center"><span className="num text-[40px] leading-none text-white">{o.left}</span></span>
              <span className="px-4 py-3 bg-iron">
                <span className="block font-semibold">{o.title} slots left</span>
                <span className="block text-sm text-smoke">Yearly ₹{o.prices.p_12m?.toLocaleString('en-IN')} · ends {fmtDate(o.endsAt)}</span>
              </span>
            </div>
          )}
        </div>

        <div className="rounded-[10px] bg-plate border border-line p-6 sm:p-8">
          {doneId ? (
            <div aria-live="polite">
              <p className="display text-[44px] text-go">Booked.</p>
              <p className="text-[17px] mt-3">See you on {fmtDow(day)}, {fmtDate(day)} at {time}. We’ve sent the details to your WhatsApp:</p>
              <div className="mt-6 rounded-[10px] bg-[#0b141a] p-4">{confirmation && <Bubble m={confirmation} />}</div>
              <p className="text-sm text-smoke mt-5">Demo: no real message was sent. Open the owner demo and this enquiry is already waiting under Enquiries.</p>
              <button onClick={() => { setDoneId(null); setName(''); setPhone('') }} className="mt-6 h-11 px-4 rounded border border-line hover:border-chalk font-semibold transition-colors duration-150">Book another person</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <label htmlFor="j-name" className="block">
                  <span className="block text-sm font-semibold mb-1.5">Your name</span>
                  <input id="j-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} aria-invalid={!!errors.name} className={cx('w-full h-12 rounded bg-rack border px-3 focus:outline-none focus:border-hyper', errors.name ? 'border-blaze' : 'border-line')} />
                  {errors.name && <span className="block text-sm text-blaze mt-1">{errors.name}</span>}
                </label>
                <label htmlFor="j-phone" className="block">
                  <span className="block text-sm font-semibold mb-1.5">WhatsApp number</span>
                  <span className="flex">
                    <span className="h-12 px-3 grid place-items-center rounded-l bg-line text-smoke">+91</span>
                    <input id="j-phone" inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, '').slice(0, 12))} aria-invalid={!!errors.phone} className={cx('w-full h-12 rounded-r bg-rack border px-3 num text-[20px] focus:outline-none focus:border-hyper', errors.phone ? 'border-blaze' : 'border-line')} />
                  </span>
                  {errors.phone && <span className="block text-sm text-blaze mt-1">{errors.phone}</span>}
                </label>
              </div>

              <fieldset>
                <legend className="text-sm font-semibold mb-1.5">Your goal</legend>
                <div className="flex flex-wrap gap-2">
                  {([['loss', 'Lose weight'], ['gain', 'Gain weight'], ['strength', 'Get strong']] as const).map(([v, l]) => (
                    <button type="button" key={v} aria-pressed={goal === v} onClick={() => setGoal(v)} className={cx('h-11 px-4 rounded font-semibold transition-colors duration-150', goal === v ? 'bg-chalk text-iron' : 'border border-line text-smoke hover:text-chalk')}>{l}</button>
                  ))}
                </div>
                {bmi && <p className="text-sm text-hyper mt-2">Your BMI {bmi} will be shared with the coach.</p>}
              </fieldset>

              <fieldset>
                <legend className="text-sm font-semibold mb-1.5">Day</legend>
                <div className="grid grid-cols-7 gap-1.5">
                  {days.map((d, i) => (
                    <button type="button" key={d} aria-pressed={day === d} onClick={() => setDay(d)} className={cx('h-16 rounded flex flex-col items-center justify-center transition-colors duration-150', day === d ? 'bg-hyper text-iron' : 'bg-rack text-smoke hover:text-chalk')}>
                      <span className="text-xs font-semibold">{i === 0 ? 'Today' : fmtDow(d)}</span>
                      <span className="num text-[22px] leading-none mt-0.5">{d.slice(8).replace(/^0/, '')}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-sm font-semibold mb-1.5">Time</legend>
                <div className="flex flex-wrap gap-1.5">
                  {TIMES.map((t) => (
                    <button type="button" key={t} aria-pressed={time === t} onClick={() => setTime(t)} className={cx('h-11 px-3.5 rounded text-[15px] font-semibold transition-colors duration-150', time === t ? 'bg-hyper text-iron' : 'bg-rack text-smoke hover:text-chalk')}>{t}</button>
                  ))}
                </div>
              </fieldset>

              <button type="submit" className="h-14 rounded bg-blaze text-white text-[17px] font-semibold hover:bg-[#ff3b4e] active:scale-[0.98] transition-[background,transform] duration-150">
                Book my free trial
              </button>
              <p className="text-xs text-smoke -mt-2">We only use your number to confirm this booking on WhatsApp.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export function Visit() {
  const q = encodeURIComponent('HYPER X FITNESS, Jayanagar, Bengaluru')
  return (
    <section id="visit" className="band pb-16 sm:pb-24 lg:pb-32">
      <div className="wrap grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-4">
        <div className="rounded-[10px] border border-line p-6 sm:p-8">
          <h2 className="display text-[clamp(44px,5.5vw,72px)]">Come say hi.</h2>
          <figure className="mt-6 max-w-[320px]">
            <img src="/img/storefront.jpg" alt="HyperX Fitness building with the blue HyperX Fitness sign board above the entrance" width={294} height={220} loading="lazy" className="w-full rounded-[10px] border border-line" />
            <figcaption className="text-sm text-smoke mt-2">Look for the HyperX Fitness board above the entrance.</figcaption>
          </figure>
          <ul className="mt-8 space-y-5 text-[17px]">
            <li className="flex gap-3"><MapPin className="text-hyper shrink-0 mt-0.5" size={20} /><span>{GYM.address}<br /><span className="text-smoke">{GYM.landmark} · Plus code {GYM.plusCode}</span></span></li>
            <li className="flex gap-3"><Clock className="text-hyper shrink-0 mt-0.5" size={20} /><span>{GYM.opens} – {GYM.closes}<br /><span className="text-smoke text-sm">Closing time from Google. Opening time to be confirmed.</span></span></li>
            <li className="flex gap-3"><Phone className="text-hyper shrink-0 mt-0.5" size={20} /><a href={TEL} className="hover:text-hyper">{GYM.phone}</a></li>
            <li className="flex gap-3"><AtSign className="text-hyper shrink-0 mt-0.5" size={20} /><a href={IG} target="_blank" rel="noreferrer" className="hover:text-hyper break-all">@{GYM.instagram}</a></li>
          </ul>
          <div className="flex flex-wrap gap-2 mt-8">
            <a href={GYM.mapsUrl} target="_blank" rel="noreferrer" className="h-12 px-5 inline-flex items-center rounded bg-chalk text-iron font-semibold hover:bg-white transition-colors duration-150">Get directions</a>
            <a href={WA()} target="_blank" rel="noreferrer" className="h-12 px-5 inline-flex items-center gap-2 rounded border border-line font-semibold hover:border-chalk transition-colors duration-150"><MessageCircle size={18} /> WhatsApp</a>
          </div>
        </div>
        <div className="rounded-[10px] overflow-hidden border border-line min-h-[360px] bg-plate">
          <iframe title="Map to HyperX Fitness, Jayanagar" src={`https://www.google.com/maps?q=${q}&output=embed`} className="size-full min-h-[360px] grayscale-[0.6] invert-[0.9] hue-rotate-180 contrast-[0.9]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="band border-t border-line pt-14 pb-28 sm:pb-14">
      <div className="wrap flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="display text-[clamp(44px,7vw,96px)]">Stronger <span className="text-hyper">every day.</span></p>
          <p className="text-smoke mt-3">{GYM.name} · {GYM.address}</p>
        </div>
        <div className="text-sm text-smoke space-y-1 text-right">
          <p><a href="/admin" className="hover:text-chalk">Staff login</a> · <a href="/app" className="hover:text-chalk">Member app</a></p>
          <p>Demo website prepared for HyperX Fitness. Not the official site yet.</p>
        </div>
      </div>
    </footer>
  )
}

/** Thumb-reach actions on phones. */
export function MobileBar() {
  return (
    <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-[1fr_1fr_1.4fr] gap-2 p-2 bg-iron/95 backdrop-blur border-t border-line pb-[max(8px,env(safe-area-inset-bottom))]">
      <a href={TEL} className="h-12 rounded border border-line grid place-items-center font-semibold"><span className="inline-flex items-center gap-1.5"><Phone size={16} /> Call</span></a>
      <a href={WA()} target="_blank" rel="noreferrer" className="h-12 rounded border border-line grid place-items-center font-semibold"><span className="inline-flex items-center gap-1.5"><MessageCircle size={16} /> WhatsApp</span></a>
      <a href="#join" className="h-12 rounded bg-blaze text-white grid place-items-center font-semibold">Free trial</a>
    </div>
  )
}
