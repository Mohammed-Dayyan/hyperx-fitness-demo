import { useStore } from '../lib/store'
import { GYM } from '../lib/gym'
import { daysFromToday } from '../lib/date'

export const WA = (text = 'Hi HyperX, I’d like to know about memberships.') => `https://wa.me/${GYM.phoneRaw}?text=${encodeURIComponent(text)}`
export const TEL = `tel:+${GYM.phoneRaw}`
export const IG = `https://www.instagram.com/${GYM.instagram}/`

export function useOffer() {
  const offer = useStore((s) => s.offers.find((o) => o.active))
  if (!offer) return null
  return { ...offer, left: Math.max(0, offer.slotsTotal - offer.slotsTaken), daysLeft: Math.max(0, daysFromToday(offer.endsAt)) }
}

export function SectionTitle({ kicker, title, sub, id }: { kicker?: string; title: string; sub?: string; id?: string }) {
  return (
    <div className="max-w-[760px]">
      {kicker && <p className="text-hyper font-semibold mb-2">{kicker}</p>}
      <h2 id={id} className="display text-[clamp(44px,6.4vw,84px)]">{title}</h2>
      {sub && <p className="text-smoke text-[17px] mt-4 max-w-[60ch]">{sub}</p>}
    </div>
  )
}

export function scrollToJoin(goal?: string, bmi?: number) {
  window.dispatchEvent(new CustomEvent('hx:join', { detail: { goal, bmi } }))
  document.getElementById('join')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
