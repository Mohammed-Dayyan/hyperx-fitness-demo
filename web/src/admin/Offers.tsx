import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Globe, Send } from 'lucide-react'
import { useStore } from '../lib/store'
import { addDays, daysFromToday, fmtDate, today } from '../lib/date'
import { inr } from '../lib/format'
import { GYM } from '../lib/gym'
import type { Offer } from '../lib/types'
import { Button, Field, Input, Panel, Segmented, Tag, cx } from '../components/ui'
import { PageHead } from './AdminLayout'
import { drawPoster } from './poster'

type Audience = Offer['audience']
const AUD: { value: Audience; label: string }[] = [
  { value: 'lapsed', label: 'Lapsed members' },
  { value: 'expiring', label: 'Ending soon' },
  { value: 'leads', label: 'Enquiries' },
  { value: 'everyone', label: 'Everyone' },
]

export default function Offers() {
  const s = useStore()
  const live = s.offers.find((o) => o.active)
  const [draft, setDraft] = useState(() => ({
    id: live?.id as string | undefined,
    title: live?.title ?? 'Summer shred offer',
    line: live?.line ?? 'Start stronger. Limited slots.',
    y: String(live?.prices.p_12m ?? 8999),
    two: String(live?.prices.p_24m ?? 14999),
    endsAt: live?.endsAt ?? addDays(today(), 14),
    slots: String(live?.slotsTotal ?? 50),
    audience: (live?.audience ?? 'lapsed') as Audience,
  }))
  const set = <K extends keyof typeof draft>(k: K, v: (typeof draft)[K]) => setDraft((d) => ({ ...d, [k]: v }))

  const yearly = Number(draft.y) || 0
  const two = Number(draft.two) || 0
  const slotsTotal = Math.max(1, Number(draft.slots) || 1)
  const taken = draft.id ? s.offers.find((o) => o.id === draft.id)?.slotsTaken ?? 0 : 0
  const left = Math.max(0, slotsTotal - taken)

  const audienceCount = useMemo(() => {
    const T = today()
    const ms = s.members.filter((m) => {
      const d = daysFromToday(m.endDate)
      if (draft.audience === 'lapsed') return m.endDate < T && d > -120
      if (draft.audience === 'expiring') return d >= 0 && d <= 14
      if (draft.audience === 'leads') return false
      return true
    }).length
    const ls = draft.audience === 'leads' || draft.audience === 'everyone' ? s.leads.filter((l) => l.stage !== 'joined').length : 0
    return ms + ls
  }, [s.members, s.leads, draft.audience])

  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const t = setTimeout(() => {
      if (canvas.current) void drawPoster(canvas.current, { title: draft.title || 'Offer', line: draft.line, prices: [{ label: 'Yearly', price: yearly }, { label: '2 years', price: two }].filter((p) => p.price > 0), ends: fmtDate(draft.endsAt), slotsLeft: left })
    }, 120)
    return () => clearTimeout(t)
  }, [draft.title, draft.line, yearly, two, draft.endsAt, left])

  const valid = draft.title.trim().length >= 3 && yearly > 0 && draft.endsAt >= today()

  const save = (): Offer => {
    const o = s.saveOffer({ id: draft.id, title: draft.title.trim().slice(0, 40), line: draft.line.trim().slice(0, 80), planIds: ['p_12m', 'p_24m'].filter((p) => (p === 'p_12m' ? yearly : two) > 0), prices: { p_12m: yearly, p_24m: two }, endsAt: draft.endsAt, slotsTotal, active: true, audience: draft.audience })
    set('id', o.id)
    return o
  }
  const publish = () => { save(); s.toast({ title: 'Live on the website', body: 'The red offer strip, pricing and trial form now show this offer.', tone: 'ok' }) }
  const blast = () => {
    const o = save()
    const n = s.broadcastOffer(o.id)
    s.toast({ title: `Offer sent to ${n} people on WhatsApp`, body: 'Replies land in the WhatsApp inbox. “YES” replies become enquiries.', tone: 'ok' })
  }
  const download = () => {
    if (!canvas.current) return
    const a = document.createElement('a')
    a.href = canvas.current.toDataURL('image/png')
    a.download = `hyperx-${draft.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
    a.click()
  }

  const priceLine = `Yearly ${inr(yearly)}${two ? ` · 2 years ${inr(two)}` : ''}`

  return (
    <div>
      <PageHead title="Offer builder" sub="Write the offer once. It goes live on the website, goes out on WhatsApp, and gives you an Instagram poster in your style." />

      <div className="grid xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-4">
        <Panel title="The offer">
          <div className="px-4 sm:px-5 pb-5 grid gap-4">
            <Field label="Offer name" htmlFor="o-title"><Input id="o-title" value={draft.title} maxLength={40} onChange={(e) => set('title', e.target.value)} /></Field>
            <Field label="One line" htmlFor="o-line" hint="Shown under the title on the poster and website."><Input id="o-line" value={draft.line} maxLength={80} onChange={(e) => set('line', e.target.value)} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Yearly price (₹)" htmlFor="o-y"><Input id="o-y" inputMode="numeric" className="num text-lg" value={draft.y} onChange={(e) => set('y', e.target.value.replace(/\D/g, '').slice(0, 6))} /></Field>
              <Field label="2-year price (₹)" htmlFor="o-2" hint="Leave 0 to skip"><Input id="o-2" inputMode="numeric" className="num text-lg" value={draft.two} onChange={(e) => set('two', e.target.value.replace(/\D/g, '').slice(0, 6))} /></Field>
              <Field label="Ends on" htmlFor="o-end"><Input id="o-end" type="date" min={today()} value={draft.endsAt} onChange={(e) => set('endsAt', e.target.value)} /></Field>
              <Field label="Slots" htmlFor="o-slots" hint={draft.id ? `${taken} already taken` : 'Counts down on the website'}><Input id="o-slots" inputMode="numeric" className="num text-lg" value={draft.slots} onChange={(e) => set('slots', e.target.value.replace(/\D/g, '').slice(0, 4))} /></Field>
            </div>
            <div>
              <p className="text-sm font-semibold mb-1.5">Send to</p>
              <Segmented<Audience> label="Audience" value={draft.audience} onChange={(v) => set('audience', v)} options={AUD} />
              <p className="text-sm text-smoke mt-2"><b className="num text-chalk text-lg">{audienceCount}</b> people will get it on WhatsApp</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="primary" onClick={blast} disabled={!valid}><Send size={16} /> Publish & send to {audienceCount}</Button>
              <Button onClick={publish} disabled={!valid}><Globe size={16} /> Only publish on website</Button>
            </div>
          </div>
        </Panel>

        <div className="grid gap-4 content-start">
          <Panel title="Instagram poster" sub="1080 × 1350 · updates as you type" action={<Button size="sm" onClick={download}><Download size={15} /> Download</Button>}>
            <div className="px-4 sm:px-5 pb-5 grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 items-start">
              <canvas ref={canvas} className="w-full h-auto rounded border border-line bg-iron" aria-label="Poster preview" />
              <div className="grid gap-4">
                <div>
                  <p className="text-sm text-smoke mb-2">Website strip</p>
                  <div className="rounded bg-blaze text-white px-3 py-2 text-sm">
                    <span className="display text-base mr-2">{draft.title || 'Offer'}</span>
                    <span className="font-semibold">{priceLine}</span>
                    <span className="block opacity-90 mt-0.5"><b className="num">{left}</b> slots left · ends {fmtDate(draft.endsAt)}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-smoke mb-2">WhatsApp message</p>
                  <div className="rounded-[10px] bg-[#0b141a] p-3">
                    <div className="ml-auto max-w-[95%] rounded-lg rounded-tr-none bg-[#005c4b] text-[#e9edef] px-2.5 py-1.5 text-[13px] leading-snug whitespace-pre-line">
                      {`🔥 ${(draft.title || 'Offer').toUpperCase()} at HyperX Fitness, Ravi!\n${priceLine}\n${draft.line}\nOffer ends ${fmtDate(draft.endsAt)}. Only ${left} slots left. Reply YES to book yours. 📞 ${GYM.phone}`}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="Past and current offers">
            <ul className="divide-y divide-line">
              {s.offers.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-3 px-4 sm:px-5 py-3">
                  <div className="flex-1 min-w-[180px]">
                    <p className="font-semibold">{o.title} {o.active && <Tag tone="go" className="ml-1">Live</Tag>}</p>
                    <p className="text-sm text-smoke">Yearly {inr(o.prices.p_12m ?? 0)} · ends {fmtDate(o.endsAt)} · sent to {o.sentTo}</p>
                  </div>
                  <div className="w-40">
                    <p className="text-sm"><b className="num text-lg">{o.slotsTaken}</b><span className="text-smoke">/{o.slotsTotal} slots</span></p>
                    <div className="h-1.5 rounded-full bg-rack mt-1 overflow-hidden"><div className={cx('h-full rounded-full', o.active ? 'bg-blaze' : 'bg-smoke')} style={{ width: `${(o.slotsTaken / o.slotsTotal) * 100}%` }} /></div>
                  </div>
                  {o.active && <Button size="sm" variant="quiet" onClick={() => { s.endOffer(o.id); s.toast({ title: 'Offer ended', body: 'Removed from the website.', tone: 'info' }) }}>End offer</Button>}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  )
}
