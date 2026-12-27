import { addDays, daysFromToday, monthLabel, parseDate, today, toISODate } from './date'
import { OPEN_HOUR, CLOSE_HOUR } from './gym'
import type { CheckIn, Equipment, Member, Payment } from './types'

export type MemberStatus = 'active' | 'expiring' | 'expired' | 'at-risk'

export function memberStatus(m: Member): MemberStatus {
  const d = daysFromToday(m.endDate)
  if (d < 0) return 'expired'
  if (d <= 7) return 'expiring'
  if (m.lastVisit && -daysFromToday(m.lastVisit) >= 10) return 'at-risk'
  return 'active'
}

export const STATUS_LABEL: Record<MemberStatus, string> = {
  active: 'Active',
  expiring: 'Ends this week',
  expired: 'Lapsed',
  'at-risk': 'Not seen 10+ days',
}

export function daysSinceVisit(m: Member): number {
  return m.lastVisit ? -daysFromToday(m.lastVisit) : 99
}

/** Members checked in within the last 75 minutes. */
export function inGymNow(checkins: CheckIn[], now = Date.now()): CheckIn[] {
  const cut = now - 75 * 60000
  const seen = new Set<string>()
  const out: CheckIn[] = []
  for (let i = checkins.length - 1; i >= 0; i--) {
    const c = checkins[i]!
    const t = new Date(c.ts).getTime()
    if (t < cut) break
    if (t > now || seen.has(c.memberId)) continue
    seen.add(c.memberId)
    out.push(c)
  }
  return out
}

/** Average check-ins per hour for a weekday (0=Sun) over the last 4 weeks. */
export function busyByHour(checkins: CheckIn[], weekday?: number): { hour: number; label: string; avg: number }[] {
  const counts = new Map<number, number>()
  const days = new Set<string>()
  const T = today()
  for (const c of checkins) {
    const d = new Date(c.ts)
    const iso = toISODate(d)
    if (iso === T) continue
    if (weekday !== undefined && d.getDay() !== weekday) continue
    days.add(iso)
    counts.set(d.getHours(), (counts.get(d.getHours()) ?? 0) + 1)
  }
  const n = Math.max(1, days.size)
  const out = []
  for (let h = Math.floor(OPEN_HOUR); h < CLOSE_HOUR; h++) {
    out.push({ hour: h, label: hourLabel(h), avg: Math.round(((counts.get(h) ?? 0) / n) * 10) / 10 })
  }
  return out
}

export function hourLabel(h: number): string {
  const ap = h >= 12 ? 'pm' : 'am'
  return `${h % 12 || 12}${ap}`
}

export function crowdLevel(n: number): { label: string; tone: 'go' | 'warn' | 'blaze'; pct: number } {
  const cap = 40
  const pct = Math.min(1, n / cap)
  if (pct < 0.35) return { label: 'Quiet. Every rack is free.', tone: 'go', pct }
  if (pct < 0.7) return { label: 'Steady. Short waits on benches.', tone: 'warn', pct }
  return { label: 'Peak hour. Expect to share.', tone: 'blaze', pct }
}

export function isOpenNow(d = new Date()): boolean {
  const h = d.getHours() + d.getMinutes() / 60
  return h >= OPEN_HOUR && h < CLOSE_HOUR
}

export function revenueByMonth(payments: Payment[], months = 6): { month: string; membership: number; pt: number; total: number }[] {
  const T = parseDate(today())
  const out = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(T.getFullYear(), T.getMonth() - i, 1)
    const key = toISODate(d).slice(0, 7)
    const ps = payments.filter((p) => p.date.startsWith(key))
    const membership = ps.filter((p) => p.kind === 'membership').reduce((a, p) => a + p.amount, 0)
    const pt = ps.filter((p) => p.kind === 'pt').reduce((a, p) => a + p.amount, 0)
    out.push({ month: monthLabel(toISODate(d)), membership, pt, total: membership + pt })
  }
  return out
}

export function collectedOn(payments: Payment[], date: string) {
  const ps = payments.filter((p) => p.date === date)
  return {
    total: ps.reduce((a, p) => a + p.amount, 0),
    count: ps.length,
    byMode: (['UPI', 'Cash', 'Card'] as const).map((mode) => ({ mode, amount: ps.filter((p) => p.mode === mode).reduce((a, p) => a + p.amount, 0) })),
  }
}

export function equipStatus(e: Equipment): 'ok' | 'due' | 'broken' {
  if (e.issues.some((i) => !i.resolved)) return 'broken'
  const next = addDays(e.lastService, e.serviceEveryDays)
  if (daysFromToday(next) <= 7) return 'due'
  return 'ok'
}

export function nextService(e: Equipment): string {
  return addDays(e.lastService, e.serviceEveryDays)
}

export function streak(checkins: CheckIn[], memberId: string): number {
  const days = new Set(checkins.filter((c) => c.memberId === memberId).map((c) => toISODate(new Date(c.ts))))
  let n = 0
  let d = today()
  if (!days.has(d)) d = addDays(d, -1)
  // Sundays don't break a streak
  for (let i = 0; i < 120; i++) {
    if (days.has(d)) n++
    else if (parseDate(d).getDay() !== 0) break
    d = addDays(d, -1)
  }
  return n
}

/** Money at stake: members whose plan ends in the next 7 days or lapsed in the last 30. */
export function renewalsAtStake(members: Member[], planPrice: (id: string) => number) {
  const due = members.filter((m) => {
    const d = daysFromToday(m.endDate)
    return d >= -30 && d <= 7
  })
  return { count: due.length, amount: due.reduce((a, m) => a + planPrice(m.planId), 0), members: due }
}
