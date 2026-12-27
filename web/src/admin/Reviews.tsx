import { useMemo, useState } from 'react'
import { Copy, Star, Send, FastForward } from 'lucide-react'
import { useStore } from '../lib/store'
import { COMPETITORS, REVIEWS } from '../lib/gym'
import { daysBetween, today } from '../lib/date'
import type { Review } from '../lib/types'
import { Avatar, Button, Panel, Tag } from '../components/ui'
import { PageHead } from './AdminLayout'

const GOAL = 100

function suggestReply(r: Review): string {
  const first = r.author.split(' ')[0]
  const t = r.text.toLowerCase()
  if (t.includes('roman')) return `Thank you ${first}! Coach Roman will be happy to read this. Proud of the work you’ve put in. See you on the floor 💪 — Team HyperX`
  if (t.includes('clean') || t.includes('spotless')) return `Thanks ${first}! Keeping the floor clean is something the whole team takes seriously, so this means a lot. Keep training hard! — Team HyperX`
  if (t.includes('budget')) return `Thank you ${first}! Good training shouldn’t cost a fortune. Glad you’re with us. — Team HyperX`
  if (t.includes('equipment') || t.includes('machine')) return `Thanks ${first}! We service every machine on a schedule so you never have to work around a broken one. See you soon! — Team HyperX`
  if (t.includes('beginner')) return `Thank you ${first}! Whether it’s day one or year five, our trainers are always around to fix your form. Glad you’re here. — Team HyperX`
  return `Thank you so much ${first}! Glad you love training at HyperX. See you on the floor 💪 — Team HyperX`
}

export default function Reviews() {
  const s = useStore()
  const [sel, setSel] = useState<Set<string> | null>(null)
  const T = today()

  const ready = useMemo(() => {
    const cut = new Date(Date.now() - 28 * 86400000).toISOString()
    const visits = new Map<string, number>()
    for (const c of s.checkins) if (c.ts >= cut) visits.set(c.memberId, (visits.get(c.memberId) ?? 0) + 1)
    return s.members
      .filter((m) => m.endDate >= T && !m.reviewAsked && !m.reviewed)
      .map((m) => ({ m, v: visits.get(m.id) ?? 0, days: daysBetween(m.startDate, T) }))
      .filter((x) => x.v >= 10 || (x.days >= 30 && x.v >= 6))
      .sort((a, b) => b.v - a.v)
  }, [s.members, s.checkins, T])

  const chosen = sel ?? new Set(ready.map((x) => x.m.id))
  const asked = s.members.filter((m) => m.reviewAsked && !m.reviewed).length
  const competitor = COMPETITORS.find((c) => !c.you)!
  const max = Math.max(competitor.reviews, s.reviewCount)

  const ask = () => {
    const n = s.askReviews([...chosen])
    s.toast({ title: `Review request sent to ${n} happy members`, body: 'Each message has a one-tap link to your Google review page.', tone: 'ok' })
    setSel(null)
  }
  const later = () => {
    const n = s.simulateReviewsIn()
    s.toast({ title: `${n} new Google review${n > 1 ? 's' : ''} came in`, body: 'Simulated: about 4 in 10 asked members usually leave one.', tone: 'ok' })
  }

  return (
    <div>
      <PageHead title="Google reviews" sub="You’re rated 5.0, but with 27 reviews few people find you on Google Maps. Ask your regulars at the right moment and watch the count grow." />

      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-4">
        <Panel>
          <div className="p-5">
            <p className="text-sm text-smoke">Your Google reviews</p>
            <p className="flex items-baseline gap-3 mt-1">
              <span className="num text-[64px] leading-none">{s.reviewCount}</span>
              <span className="flex items-center gap-1 text-warn"><Star size={18} fill="currentColor" strokeWidth={0} /><span className="num text-2xl text-chalk">5.0</span></span>
            </p>
            <div className="mt-4 h-2.5 rounded-full bg-rack overflow-hidden"><div className="h-full bg-hyper rounded-full transition-[width] duration-300" style={{ width: `${Math.min(100, (s.reviewCount / GOAL) * 100)}%` }} /></div>
            <p className="text-sm text-smoke mt-2">{GOAL - s.reviewCount > 0 ? `${GOAL - s.reviewCount} to go for 100` : 'Goal reached'} · {asked} asked and waiting</p>
            {asked > 0 && <Button size="sm" variant="quiet" className="mt-3 -ml-3" onClick={later}><FastForward size={15} /> Demo: skip a week</Button>}
          </div>
        </Panel>
        <Panel title="Who shows up first on Google Maps" sub="Review count is part of how Google ranks nearby gyms.">
          <div className="px-5 pb-5 grid gap-3">
            {[{ name: 'HyperX Fitness (you)', reviews: s.reviewCount, rating: 5.0, you: true }, competitor].map((c) => (
              <div key={c.name}>
                <div className="flex justify-between text-sm"><span className={c.you ? 'font-semibold' : 'text-smoke'}>{c.name}</span><span className="text-smoke">{c.rating.toFixed(1)}★</span></div>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex-1 h-6 rounded bg-rack overflow-hidden"><div className={c.you ? 'h-full bg-hyper' : 'h-full bg-smoke/50'} style={{ width: `${(c.reviews / max) * 100}%` }} /></div>
                  <span className="num text-xl w-12 text-right">{c.reviews}</span>
                </div>
              </div>
            ))}
            <p className="text-xs text-smoke">From Google search results, Dec 2026.</p>
          </div>
        </Panel>
      </div>

      <div className="grid xl:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] gap-4 mt-4">
        <Panel
          title={`Ready to ask · ${ready.length}`}
          sub="Members with 10+ visits this month, or 30 days in and coming regularly. Happy, and not asked before."
          action={<Button variant="primary" size="sm" onClick={ask} disabled={!chosen.size}><Send size={15} /> Ask {chosen.size}</Button>}
        >
          <ul className="divide-y divide-line max-h-[520px] overflow-y-auto">
            {ready.map(({ m, v }) => (
              <li key={m.id} className="flex items-center gap-3 px-4 sm:px-5 py-2.5">
                <input type="checkbox" aria-label={`Ask ${m.name}`} checked={chosen.has(m.id)} onChange={() => { const n = new Set(chosen); if (n.has(m.id)) n.delete(m.id); else n.add(m.id); setSel(n) }} className="size-4 accent-[#2E9BFF]" />
                <Avatar name={m.name} size={32} />
                <span className="flex-1 font-semibold truncate">{m.name}</span>
                <span className="text-sm text-smoke"><b className="num text-chalk text-base">{v}</b> visits in 28 days</span>
              </li>
            ))}
            {ready.length === 0 && <li className="px-5 py-10 text-center text-smoke">Everyone eligible has been asked. New names appear as members hit 10 visits.</li>}
          </ul>
        </Panel>

        <Panel title="Reply to reviews" sub="A personal reply instead of “Thank you”. Written from what each member said.">
          <ul className="divide-y divide-line max-h-[620px] overflow-y-auto">
            {REVIEWS.slice(0, 6).map((r) => {
              const reply = suggestReply(r)
              return (
                <li key={r.id} className="px-4 sm:px-5 py-4">
                  <p className="flex items-center gap-2 text-sm"><span className="font-semibold">{r.author}</span><span className="flex text-warn">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} fill="currentColor" strokeWidth={0} />)}</span><span className="text-smoke">{r.ago}</span></p>
                  <p className="text-sm text-smoke mt-1 line-clamp-2">“{r.text}”</p>
                  <div className="mt-2.5 rounded border border-line bg-iron p-3 text-[15px]">
                    <p>{reply}</p>
                    <div className="flex items-center justify-between mt-2">
                      <Tag tone="hyper">Suggested reply</Tag>
                      <Button size="sm" variant="quiet" onClick={() => { void navigator.clipboard?.writeText(reply); s.toast({ title: 'Reply copied', body: 'Paste it under the review on Google.', tone: 'info' }) }}><Copy size={14} /> Copy</Button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
