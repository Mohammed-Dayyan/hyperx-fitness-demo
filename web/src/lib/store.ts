import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { buildSeed, DEMO_MEMBER_ID, type SeedState } from './seed'
import { addDays, addMonths, today, fmtDate, daysFromToday } from './date'
import { fill, inr, uid } from './format'
import { GYM } from './gym'
import type {
  Channel, EquipIssue, Goal, Lang, Lead, LeadSource, LeadStage, Member, Message, Offer, PayMode, Toast, WorkoutSet,
} from './types'

// DEVELOPMENT ONLY — NOT SECURE FOR PRODUCTION.
// All demo data lives in the visitor's browser (localStorage). No backend, no auth,
// no real messages are sent. A production build would move this behind an API with
// per-gym (tenant) authorization on every query.

interface Actions {
  resetDemo: () => void
  toast: (t: Omit<Toast, 'id'>) => void
  dismissToast: (id: string) => void
  /** last message "sent", shown in the phone preview */
  preview: Message | null
  closePreview: () => void

  sendMessage: (m: { toId?: string; toName: string; phone: string; body: string; channel?: Channel; automationId?: string; silent?: boolean }) => Message
  sendTemplate: (automationId: string, member: Member, vars?: Record<string, string | number>) => Message | null

  addLead: (l: { name: string; phone: string; goal: Goal; source: LeadSource; trialDate?: string; trialTime?: string; note?: string; bmi?: number }) => Lead
  setLeadStage: (id: string, stage: LeadStage) => void
  followUpLead: (id: string) => void
  convertLead: (id: string, planId: string, mode: PayMode) => Member | null

  renewMember: (memberId: string, planId: string, mode: PayMode) => void
  checkIn: (memberId: string, via?: 'QR' | 'Biometric' | 'Desk') => void
  setTrainer: (memberId: string, trainerId: string | undefined) => void
  setDiet: (memberId: string, dietId: string) => void

  toggleAutomation: (id: string) => void

  saveOffer: (o: Omit<Offer, 'id' | 'gymId' | 'createdAt' | 'sentTo' | 'slotsTaken'> & { id?: string }) => Offer
  broadcastOffer: (offerId: string) => number
  endOffer: (offerId: string) => void

  reportIssue: (equipmentId: string, note: string, by: string) => void
  resolveIssue: (equipmentId: string, issueId: string) => void
  markServiced: (equipmentId: string) => void

  markAttendance: (staffId: string, date: string, v: 'P' | 'A' | 'L') => void
  addPTSession: (trainerId: string, memberId: string, date: string, time: string) => void
  completePT: (id: string) => void

  bookSteam: (memberId: string, date: string, time: string) => boolean
  cancelSteam: (id: string) => void

  askReviews: (memberIds: string[]) => number
  simulateReviewsIn: () => number

  logWorkout: (day: string, sets: WorkoutSet[]) => void
  logWeight: (memberId: string, kg: number) => void
}

export type Store = SeedState & Actions & { toasts: Toast[] }

const PAY_LINK = 'hyperx.link/pay'
const REVIEW_LINK = 'g.page/r/hyperx-jayanagar/review'

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...buildSeed(),
      toasts: [],
      preview: null,

      resetDemo: () => set({ ...buildSeed(), toasts: [], preview: null }),

      toast: (t) => {
        const id = uid('t')
        set((s) => ({ toasts: [...s.toasts, { ...t, id }] }))
        setTimeout(() => get().dismissToast(id), 4200)
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      closePreview: () => set({ preview: null }),

      sendMessage: ({ toId, toName, phone, body, channel = 'WhatsApp', automationId, silent }) => {
        const msg: Message = { id: uid('msg'), gymId: GYM.id, toId, toName, phone, channel, automationId, body, ts: new Date().toISOString(), status: 'sent' }
        set((s) => ({ messages: [msg, ...s.messages], preview: silent ? s.preview : msg }))
        // pretend delivery receipts arrive
        setTimeout(() => set((s) => ({ messages: s.messages.map((m) => (m.id === msg.id ? { ...m, status: 'delivered' } : m)) })), 1200)
        setTimeout(() => set((s) => ({ messages: s.messages.map((m) => (m.id === msg.id ? { ...m, status: 'read' } : m)) })), 4000)
        if (automationId) set((s) => ({ automations: s.automations.map((a) => (a.id === automationId ? { ...a, sent30d: a.sent30d + 1 } : a)) }))
        return msg
      },

      sendTemplate: (automationId, member, vars = {}) => {
        const a = get().automations.find((x) => x.id === automationId)
        if (!a) return null
        const plan = get().plans.find((p) => p.id === member.planId)
        const offer = get().offers.find((o) => o.active)
        const tpl = a.templates[member.lang as Lang] ?? a.templates.en
        const body = fill(tpl, {
          name: member.name.split(' ')[0]!, date: fmtDate(member.endDate), link: automationId === 'a_review' ? REVIEW_LINK : PAY_LINK,
          plan: plan?.name ?? '', coach: 'Roman Shiva', days: member.lastVisit ? -daysFromToday(member.lastVisit) : 10,
          offer: offer ? `Yearly ${inr(offer.prices.p_12m ?? 8999)}` : 'Yearly ₹8,999', ...vars,
        })
        return get().sendMessage({ toId: member.id, toName: member.name, phone: member.phone, body, channel: a.channel, automationId, silent: vars.silent === 1 })
      },

      addLead: (l) => {
        const lead: Lead = {
          id: uid('lead'), gymId: GYM.id, name: l.name.trim().slice(0, 60), phone: l.phone.replace(/\D/g, '').slice(-10), source: l.source, goal: l.goal,
          stage: l.trialDate ? 'trial' : 'new', createdAt: new Date().toISOString(), trialDate: l.trialDate, trialTime: l.trialTime,
          note: l.note?.slice(0, 200), bmi: l.bmi, followUps: 0, fresh: true,
        }
        set((s) => ({
          leads: [lead, ...s.leads],
          offers: s.offers.map((o) => (o.active && o.slotsTaken < o.slotsTotal ? { ...o, slotsTaken: o.slotsTaken + 1 } : o)),
        }))
        // instant WhatsApp confirmation to the lead (silent: the visitor is on the public site)
        get().sendMessage({
          toId: lead.id, toName: lead.name, phone: lead.phone, silent: true, automationId: 'a_trial',
          body: `Hi ${lead.name.split(' ')[0]}, your free trial at HyperX Fitness is booked${lead.trialDate ? ` for ${fmtDate(lead.trialDate)}, ${lead.trialTime}` : ''}. 📍 ${GYM.address}. Bring a towel & water. See you on the floor! — Team HyperX`,
        })
        return lead
      },

      setLeadStage: (id, stage) => set((s) => ({ leads: s.leads.map((l) => (l.id === id ? { ...l, stage, fresh: false } : l)) })),

      followUpLead: (id) => {
        const l = get().leads.find((x) => x.id === id)
        if (!l) return
        const offer = get().offers.find((o) => o.active)
        get().sendMessage({
          toId: l.id, toName: l.name, phone: l.phone, automationId: 'a_trial',
          body:
            l.stage === 'new'
              ? `Hi ${l.name.split(' ')[0]}, thanks for reaching out to HyperX Fitness! Want to try a free session this week? Mornings from 5:30 am, evenings till 9 pm. Reply with a time 🙂`
              : `Hi ${l.name.split(' ')[0]}, great having you at HyperX! ${offer ? `The ${offer.title} (Yearly ${inr(offer.prices.p_12m ?? 8999)}) has ${offer.slotsTotal - offer.slotsTaken} slots left.` : ''} Shall we lock yours?`,
        })
        set((s) => ({ leads: s.leads.map((x) => (x.id === id ? { ...x, followUps: x.followUps + 1, fresh: false } : x)) }))
      },

      convertLead: (id, planId, mode) => {
        const l = get().leads.find((x) => x.id === id)
        const plan = get().plans.find((p) => p.id === planId)
        if (!l || !plan) return null
        const T = today()
        const m: Member = {
          id: uid('m'), gymId: GYM.id, name: l.name, phone: l.phone, gender: 'M', age: 27, planId, startDate: T, endDate: addMonths(T, plan.months),
          goal: l.goal, pt: false, lastVisit: T, heightCm: 172, weights: [], birthday: '01-01', joinedVia: l.source, lang: 'en',
        }
        const price = get().offers.find((o) => o.active)?.prices[planId] ?? plan.price
        const pay = { id: uid('pay'), gymId: GYM.id, memberId: m.id, planId, amount: price, mode, date: T, invoice: `HXF/26-27/${2000 + get().payments.length}`, kind: 'membership' as const }
        set((s) => ({ members: [m, ...s.members], payments: [...s.payments, pay], leads: s.leads.map((x) => (x.id === id ? { ...x, stage: 'joined', fresh: false } : x)) }))
        get().sendTemplate('a_receipt', m, { amount: inr(price), invoice: pay.invoice, date: fmtDate(m.endDate, true) })
        return m
      },

      renewMember: (memberId, planId, mode) => {
        const plan = get().plans.find((p) => p.id === planId)
        const m = get().members.find((x) => x.id === memberId)
        if (!plan || !m) return
        const T = today()
        const from = m.endDate >= T ? m.endDate : T
        const endDate = addMonths(from, plan.months)
        const price = get().offers.find((o) => o.active)?.prices[planId] ?? plan.price
        const pay = { id: uid('pay'), gymId: GYM.id, memberId, planId, amount: price, mode, date: T, invoice: `HXF/26-27/${2000 + get().payments.length}`, kind: 'membership' as const }
        set((s) => ({ members: s.members.map((x) => (x.id === memberId ? { ...x, planId, endDate, startDate: from } : x)), payments: [...s.payments, pay] }))
        const updated = get().members.find((x) => x.id === memberId)!
        get().sendTemplate('a_receipt', updated, { amount: inr(price), invoice: pay.invoice, date: fmtDate(endDate, true) })
      },

      checkIn: (memberId, via = 'QR') => {
        const T = today()
        set((s) => ({
          checkins: [...s.checkins, { id: uid('ci'), gymId: GYM.id, memberId, ts: new Date().toISOString(), via }],
          members: s.members.map((m) => (m.id === memberId ? { ...m, lastVisit: T } : m)),
        }))
      },

      setTrainer: (memberId, trainerId) => set((s) => ({ members: s.members.map((m) => (m.id === memberId ? { ...m, trainerId, pt: !!trainerId } : m)) })),
      setDiet: (memberId, dietId) => set((s) => ({ members: s.members.map((m) => (m.id === memberId ? { ...m, dietId } : m)) })),

      toggleAutomation: (id) => set((s) => ({ automations: s.automations.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)) })),

      saveOffer: (o) => {
        const existing = o.id ? get().offers.find((x) => x.id === o.id) : undefined
        const offer: Offer = existing
          ? { ...existing, ...o, id: existing.id }
          : { ...o, id: uid('offer'), gymId: GYM.id, createdAt: today(), sentTo: 0, slotsTaken: 0 }
        set((s) => ({
          offers: [offer, ...s.offers.filter((x) => x.id !== offer.id)].map((x) => (offer.active && x.id !== offer.id ? { ...x, active: false } : x)),
        }))
        return offer
      },

      broadcastOffer: (offerId) => {
        const o = get().offers.find((x) => x.id === offerId)
        if (!o) return 0
        const T = today()
        const ms = get().members.filter((m) => {
          const d = daysFromToday(m.endDate)
          if (o.audience === 'lapsed') return m.endDate < T && d > -120
          if (o.audience === 'expiring') return d >= 0 && d <= 14
          return true
        })
        const leadsTo = o.audience === 'leads' || o.audience === 'everyone' ? get().leads.filter((l) => l.stage !== 'joined') : []
        const priceLine = o.planIds.map((pid) => `${get().plans.find((p) => p.id === pid)?.name} ${inr(o.prices[pid] ?? 0)}`).join(' · ')
        const body = (n: string) => `🔥 ${o.title.toUpperCase()} at HyperX Fitness, ${n.split(' ')[0]}!\n${priceLine}\n${o.line}\nOffer ends ${fmtDate(o.endsAt)}. Only ${o.slotsTotal - o.slotsTaken} slots left. Reply YES to book yours. 📞 ${GYM.phone}`
        const all = [...ms.map((m) => ({ id: m.id, name: m.name, phone: m.phone })), ...leadsTo.map((l) => ({ id: l.id, name: l.name, phone: l.phone }))]
        all.forEach((p, i) => get().sendMessage({ toId: p.id, toName: p.name, phone: p.phone, body: body(p.name), automationId: 'a_winback', silent: i !== 0 }))
        set((s) => ({ offers: s.offers.map((x) => (x.id === offerId ? { ...x, sentTo: x.sentTo + all.length } : x)) }))
        return all.length
      },

      endOffer: (offerId) => set((s) => ({ offers: s.offers.map((x) => (x.id === offerId ? { ...x, active: false } : x)) })),

      reportIssue: (equipmentId, note, by) => {
        const issue: EquipIssue = { id: uid('iss'), date: today(), note: note.slice(0, 200), by }
        set((s) => ({ equipment: s.equipment.map((e) => (e.id === equipmentId ? { ...e, issues: [issue, ...e.issues] } : e)) }))
        const e = get().equipment.find((x) => x.id === equipmentId)
        get().sendMessage({ toName: 'Owner', phone: GYM.phoneRaw, channel: 'SMS', automationId: 'a_equip', body: `HyperX alert: ${e?.name} reported by ${by}: "${note}"` })
      },
      resolveIssue: (equipmentId, issueId) =>
        set((s) => ({ equipment: s.equipment.map((e) => (e.id === equipmentId ? { ...e, issues: e.issues.map((i) => (i.id === issueId ? { ...i, resolved: today() } : i)) } : e)) })),
      markServiced: (equipmentId) => set((s) => ({ equipment: s.equipment.map((e) => (e.id === equipmentId ? { ...e, lastService: today() } : e)) })),

      markAttendance: (staffId, date, v) => set((s) => ({ staff: s.staff.map((x) => (x.id === staffId ? { ...x, attendance: { ...x.attendance, [date]: v } } : x)) })),
      addPTSession: (trainerId, memberId, date, time) =>
        set((s) => ({ pt: [...s.pt, { id: uid('pt'), gymId: GYM.id, trainerId, memberId, date, time, done: false }] })),
      completePT: (id) => set((s) => ({ pt: s.pt.map((p) => (p.id === id ? { ...p, done: true } : p)) })),

      bookSteam: (memberId, date, time) => {
        const taken = get().steam.filter((b) => b.date === date && b.time === time).length
        if (taken >= 2) return false
        set((s) => ({ steam: [...s.steam, { id: uid('st'), gymId: GYM.id, memberId, date, time }] }))
        return true
      },
      cancelSteam: (id) => set((s) => ({ steam: s.steam.filter((b) => b.id !== id) })),

      askReviews: (memberIds) => {
        const T = today()
        const ms = get().members.filter((m) => memberIds.includes(m.id))
        ms.forEach((m, i) => get().sendTemplate('a_review', m, { silent: i === 0 ? 0 : 1 }))
        set((s) => ({ members: s.members.map((m) => (memberIds.includes(m.id) ? { ...m, reviewAsked: T } : m)), reviewsAsked: s.reviewsAsked + ms.length }))
        return ms.length
      },
      simulateReviewsIn: () => {
        const asked = get().members.filter((m) => m.reviewAsked && !m.reviewed)
        const n = Math.max(1, Math.round(asked.length * 0.4))
        const ids = new Set(asked.slice(0, n).map((m) => m.id))
        set((s) => ({ reviewCount: s.reviewCount + ids.size, members: s.members.map((m) => (ids.has(m.id) ? { ...m, reviewed: true } : m)) }))
        return ids.size
      },

      logWorkout: (day, sets) =>
        set((s) => ({ workouts: [...s.workouts, { id: uid('w'), date: today(), day, sets }] })),
      logWeight: (memberId, kg) =>
        set((s) => ({
          members: s.members.map((m) => (m.id === memberId ? { ...m, weights: [...m.weights.filter((w) => w.date !== today()), { date: today(), kg }] } : m)),
        })),
    }),
    {
      name: 'hyperx-demo-v2',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => {
        // don't persist transient UI
        const { toasts: _t, preview: _p, ...rest } = s
        void _t; void _p
        return rest
      },
      // A demo opened on a later day reseeds so dates always look current.
      onRehydrateStorage: () => (state) => {
        if (state && state.seededOn !== today()) state.resetDemo()
      },
    },
  ),
)

export { DEMO_MEMBER_ID, addDays }
