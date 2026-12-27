// Every record carries gymId so the same app can later serve many gyms
// with strict per-tenant isolation (filter every query by gymId server-side).

export type ID = string
export type ISODate = string // YYYY-MM-DD, local
export type ISOTime = string // full ISO timestamp

export type Goal = 'loss' | 'gain' | 'strength'
export type PayMode = 'UPI' | 'Cash' | 'Card'
export type Channel = 'WhatsApp' | 'SMS'
export type Lang = 'en' | 'kn' | 'hi'

export interface Plan {
  id: ID
  gymId: ID
  name: string
  months: number
  price: number
  confirmed: boolean // true = price seen on the gym's own poster
}

export interface WeightEntry { date: ISODate; kg: number }

export interface Member {
  id: ID
  gymId: ID
  name: string
  phone: string
  gender: 'M' | 'F'
  age: number
  planId: ID
  startDate: ISODate
  endDate: ISODate
  goal: Goal
  trainerId?: ID
  pt: boolean
  lastVisit?: ISODate
  heightCm: number
  weights: WeightEntry[]
  dietId?: ID
  birthday: string // MM-DD
  joinedVia: LeadSource
  lang: Lang
  reviewAsked?: ISODate
  reviewed?: boolean
}

export interface Payment {
  id: ID
  gymId: ID
  memberId: ID
  planId: ID
  amount: number
  mode: PayMode
  date: ISODate
  invoice: string
  kind: 'membership' | 'pt'
}

export type LeadSource = 'Instagram' | 'Google' | 'Walk-in' | 'Website' | 'Referral'
export type LeadStage = 'new' | 'trial' | 'visited' | 'joined' | 'lost'

export interface Lead {
  id: ID
  gymId: ID
  name: string
  phone: string
  source: LeadSource
  goal: Goal
  stage: LeadStage
  createdAt: ISOTime
  trialDate?: ISODate
  trialTime?: string
  note?: string
  bmi?: number
  followUps: number
  fresh?: boolean // just arrived from the website in this demo
}

export type StaffRole = 'Head coach' | 'Trainer' | 'Front desk' | 'Housekeeping'

export interface Staff {
  id: ID
  gymId: ID
  name: string
  role: StaffRole
  phone: string
  shift: 'Morning' | 'Evening' | 'Split'
  shiftHours: string
  salary: number
  ptFee: number // per client per month
  commissionPct: number
  real: boolean // true = named in the gym's public reviews
  attendance: Record<ISODate, 'P' | 'A' | 'L'>
}

export interface PTSession {
  id: ID
  gymId: ID
  trainerId: ID
  memberId: ID
  date: ISODate
  time: string
  done: boolean
}

export type EquipStatus = 'ok' | 'due' | 'broken'

export interface EquipIssue {
  id: ID
  date: ISODate
  note: string
  by: string
  resolved?: ISODate
}

export interface Equipment {
  id: ID
  gymId: ID
  name: string
  zone: 'Cardio' | 'Strength' | 'Free weights' | 'CrossFit' | 'Steam & showers' | 'Facility'
  qty: number
  bought: ISODate
  lastService: ISODate
  serviceEveryDays: number
  amcUntil?: ISODate
  vendor?: string
  issues: EquipIssue[]
}

export interface CheckIn {
  id: ID
  gymId: ID
  memberId: ID
  ts: ISOTime
  via: 'QR' | 'Biometric' | 'Desk'
}

export interface Message {
  id: ID
  gymId: ID
  toId?: ID
  toName: string
  phone: string
  channel: Channel
  automationId?: ID
  body: string
  ts: ISOTime
  status: 'sent' | 'delivered' | 'read' | 'replied'
}

export interface Automation {
  id: ID
  gymId: ID
  name: string
  when: string
  channel: Channel
  enabled: boolean
  sent30d: number
  templates: Record<Lang, string>
  outcome: string // what it earns the owner, shown in UI
}

export interface Offer {
  id: ID
  gymId: ID
  title: string
  line: string
  planIds: ID[]
  prices: Record<ID, number>
  endsAt: ISODate
  slotsTotal: number
  slotsTaken: number
  active: boolean
  audience: 'lapsed' | 'expiring' | 'leads' | 'everyone'
  sentTo: number
  createdAt: ISODate
}

export interface SteamBooking {
  id: ID
  gymId: ID
  memberId: ID
  date: ISODate
  time: string
}

export interface Review {
  id: ID
  author: string
  text: string
  ago: string
  real: boolean
}

export interface DietPlan {
  id: ID
  name: string
  goal: Goal
  veg: boolean
  kcal: number
  protein: number
  meals: { time: string; name: string; items: string }[]
}

export interface WorkoutSet { exercise: string; kg: number; reps: number }
export interface WorkoutLog { id: ID; date: ISODate; day: string; sets: WorkoutSet[] }

export interface Toast { id: ID; title: string; body?: string; tone: 'ok' | 'info' | 'warn' }
