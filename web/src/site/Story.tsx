import { Star, ArrowUpRight } from 'lucide-react'
import { GYM, REVIEWS } from '../lib/gym'
import { IG } from './shared'

export function Coach() {
  const quotes = REVIEWS.filter((r) => /roman/i.test(r.text))
  return (
    <section id="coach" className="relative band py-16 sm:py-24 lg:py-32 bg-hyper text-iron overflow-hidden">
      <span aria-hidden className="pointer-events-none absolute -right-[8vw] top-1/2 -translate-y-1/2 display text-[52vw] leading-none text-iron/[0.07] select-none">X</span>
      <div className="relative wrap grid lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] gap-12 items-center">
        <div>
          <p className="font-semibold">Head coach</p>
          <h2 className="display text-[clamp(56px,9vw,128px)] mt-2">Ask for Roman.</h2>
          <p className="text-[19px] mt-6 max-w-[44ch] text-iron/80">
            Coach Roman Shiva is the name that keeps coming up in our Google reviews. He corrects your form, writes your plan and keeps you showing up.
          </p>
          <p className="text-sm mt-6 text-iron/65">Other trainer profiles go here once the team shares their photos and certifications.</p>
        </div>
        <div className="grid gap-4">
          {quotes.map((q) => (
            <figure key={q.id} className="rounded-[10px] bg-iron text-chalk p-6 sm:p-7">
              <blockquote className="text-[18px] leading-relaxed">“{q.text}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-2 text-sm text-smoke">
                <span className="flex text-warn">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={13} fill="currentColor" strokeWidth={0} />)}</span>
                {q.author} · Google review · {q.ago}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Floor() {
  return (
    <section id="floor" className="band py-16 sm:py-24 lg:py-32">
      <div className="wrap">
        <div className="grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 items-end">
          <h2 className="display text-[clamp(48px,7vw,96px)]">Clean floor. Kept machines.</h2>
          <p className="text-smoke text-[17px] max-w-[48ch] lg:pb-2">“Spotless” and “well-maintained” are the words members use most in our reviews. Every machine has a service schedule, and broken ones get fixed fast.</p>
        </div>
        <div className="grid grid-cols-6 auto-rows-[minmax(150px,42vw)] sm:auto-rows-[minmax(170px,22vw)] lg:auto-rows-[230px] gap-2 mt-12">
          <figure className="relative col-span-6 sm:col-span-4 sm:row-span-2 overflow-hidden rounded-[10px]">
            <img src="/img/floor-color.jpg" alt="HyperX gym floor with dumbbell racks, benches and mirrors" loading="lazy" className="size-full object-cover" />
          </figure>
          <figure className="relative col-span-3 sm:col-span-2 sm:row-span-2 overflow-hidden rounded-[10px]">
            <img src="/img/deadlift.jpg" alt="Member deadlifting a loaded barbell on the rubber floor" loading="lazy" className="size-full object-cover object-[50%_35%]" />
          </figure>
          <figure className="relative col-span-3 sm:col-span-2 overflow-hidden rounded-[10px]">
            <img src="/img/ropes.jpg" alt="Member training with battle ropes" loading="lazy" className="size-full object-cover object-[50%_40%]" />
          </figure>
          <figure className="relative col-span-3 sm:col-span-2 overflow-hidden rounded-[10px]">
            <img src="/img/floor-machines.jpg" alt="Row of strength machines on the wood-finish floor" loading="lazy" className="size-full object-cover object-[50%_75%]" />
          </figure>
          <figure className="relative col-span-3 sm:col-span-2 overflow-hidden rounded-[10px]">
            <img src="/img/cardio.jpg" alt="Cardio section with cross-trainers and a training tyre" loading="lazy" className="size-full object-cover" />
          </figure>
        </div>
        <a href={IG} target="_blank" rel="noreferrer" className="group mt-2 rounded-[10px] bg-plate border border-line px-5 py-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 hover:border-hyper transition-colors duration-150">
          <span className="text-smoke text-sm">Reels, offers, workout tips</span>
          <span className="flex items-center gap-2">
            <span className="font-semibold text-[17px] break-all">@{GYM.instagram}</span>
            <ArrowUpRight className="shrink-0 text-hyper group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150" />
          </span>
        </a>
        <p className="text-xs text-smoke mt-3">Photos taken from HyperX’s Google and Instagram pages for this demo. To be replaced with proper shoots.</p>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-10">
          <h3 className="font-semibold text-[17px]">On the floor</h3>
          <ul className="flex flex-wrap gap-2">
            {[...GYM.services, 'Power racks', 'Dumbbells to 50 kg', 'Cable crossover', 'Leg press & hack squat', 'Treadmills', 'Spin bikes', 'Air bikes & rowers', 'Showers', 'Drinking water'].map((s) => (
              <li key={s} className="rounded border border-line px-3 py-2 text-[15px]">{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function Reviews() {
  const rest = REVIEWS.filter((r) => !/roman/i.test(r.text))
  return (
    <section id="reviews" className="band py-16 sm:py-24 lg:py-32 bg-plate">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3">
              <span className="num text-[96px] sm:text-[120px] leading-[0.8]">5.0</span>
              <span>
                <span className="flex text-warn">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={20} fill="currentColor" strokeWidth={0} />)}</span>
                <span className="block text-smoke mt-1">{GYM.reviewCount} Google reviews</span>
              </span>
            </p>
            <h2 className="display text-[clamp(40px,5vw,64px)] mt-4">Members say it better.</h2>
          </div>
          <a href={GYM.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold underline decoration-hyper decoration-2 underline-offset-[6px] hover:text-hyper transition-colors duration-150">
            Read all on Google <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="mt-12 columns-1 sm:columns-2 lg:columns-3 gap-4 [&>*]:mb-4">
          {rest.map((r) => (
            <figure key={r.id} className="break-inside-avoid rounded-[10px] border border-line bg-iron p-6">
              <blockquote className={r.text.length > 120 ? 'text-[17px] leading-relaxed' : 'text-[22px] leading-snug font-semibold'}>“{r.text}”</blockquote>
              <figcaption className="mt-4 text-sm text-smoke">{r.author} · {r.ago}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
