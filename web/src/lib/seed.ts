import { GYM, OPEN_HOUR, CLOSE_HOUR } from './gym'
import { addDays, addMonths, today, parseDate } from './date'
import type {
  Automation, CheckIn, DietPlan, Equipment, Goal, Lead, LeadSource, LeadStage, Member, Message,
  Offer, Payment, PayMode, Plan, PTSession, Staff, SteamBooking, WorkoutLog, Lang,
} from './types'

/** Deterministic PRNG so the demo looks the same on every machine. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const G = GYM.id

export const PLANS: Plan[] = [
  { id: 'p_1m', gymId: G, name: 'Monthly', months: 1, price: 1499, confirmed: false },
  { id: 'p_3m', gymId: G, name: 'Quarterly', months: 3, price: 3999, confirmed: false },
  { id: 'p_6m', gymId: G, name: 'Half-yearly', months: 6, price: 5999, confirmed: false },
  { id: 'p_12m', gymId: G, name: 'Yearly', months: 12, price: 8999, confirmed: true },
  { id: 'p_24m', gymId: G, name: '2 Years', months: 24, price: 14999, confirmed: true },
]
export const PT_FEE = 4000

const FIRST_M = ['Karthik', 'Rahul', 'Abhishek', 'Pradeep', 'Naveen', 'Suhas', 'Varun', 'Rohit', 'Manoj', 'Kiran', 'Darshan', 'Yashas', 'Imran', 'Faizan', 'Arjun', 'Nikhil', 'Sandeep', 'Harsha', 'Vinay', 'Gagan', 'Akash', 'Tejas', 'Sameer', 'Adarsh', 'Chetan', 'Pavan', 'Shreyas', 'Rakesh', 'Ayaan', 'Zaid', 'Lohith', 'Mithun', 'Prajwal', 'Sharath', 'Vikram', 'Anand', 'Deepak', 'Girish', 'Hemanth', 'Jeevan']
const FIRST_F = ['Ananya', 'Priya', 'Meghana', 'Sneha', 'Kavya', 'Divya', 'Ayesha', 'Pooja', 'Shruthi', 'Bhavana', 'Sana', 'Nandini', 'Ramya', 'Keerthi', 'Apoorva', 'Fathima', 'Spoorthi', 'Harini', 'Tanvi', 'Deepika']
const LAST = ['Gowda', 'Rao', 'Shetty', 'Kumar', 'Reddy', 'Hegde', 'Naik', 'Prasad', 'Murthy', 'Iyer', 'Khan', 'Ahmed', 'Bhat', 'Jain', 'Raj', 'Nair', 'Patil', 'Swamy', 'Kulkarni', 'Pasha']

export const DIETS: DietPlan[] = [
  {
    id: 'd_loss_veg', name: 'Fat loss · veg', goal: 'loss', veg: true, kcal: 1700, protein: 110,
    meals: [
      { time: '6:30 am', name: 'Pre-workout', items: 'Black coffee, 1 banana' },
      { time: '8:30 am', name: 'Breakfast', items: '2 moong dal chillas, mint chutney, 150 g curd' },
      { time: '1:00 pm', name: 'Lunch', items: '1 cup brown rice, dal, palya, salad, buttermilk' },
      { time: '5:00 pm', name: 'Snack', items: 'Roasted chana 40 g, green tea' },
      { time: '8:30 pm', name: 'Dinner', items: '150 g paneer bhurji, 2 phulkas, cucumber' },
    ],
  },
  {
    id: 'd_loss_nv', name: 'Fat loss · non-veg', goal: 'loss', veg: false, kcal: 1800, protein: 140,
    meals: [
      { time: '6:30 am', name: 'Pre-workout', items: 'Black coffee, 1 banana' },
      { time: '8:30 am', name: 'Breakfast', items: '4 egg whites + 1 whole egg, 2 slices brown bread' },
      { time: '1:00 pm', name: 'Lunch', items: '150 g grilled chicken, 1 cup rice, rasam, salad' },
      { time: '5:00 pm', name: 'Snack', items: 'Whey scoop in water, 1 apple' },
      { time: '8:30 pm', name: 'Dinner', items: 'Fish curry (150 g), 2 phulkas, sautéed beans' },
    ],
  },
  {
    id: 'd_gain_veg', name: 'Muscle gain · veg', goal: 'gain', veg: true, kcal: 2900, protein: 130,
    meals: [
      { time: '7:00 am', name: 'Breakfast', items: 'Oats with milk, peanut butter, banana' },
      { time: '10:30 am', name: 'Mid-morning', items: '2 ragi mudde balls with soppu saaru' },
      { time: '1:30 pm', name: 'Lunch', items: 'Rice, rajma, paneer 100 g, curd' },
      { time: '5:00 pm', name: 'Post-workout', items: 'Whey + milk, 4 dates' },
      { time: '9:00 pm', name: 'Dinner', items: '3 chapatis, soya chunks curry, salad' },
    ],
  },
  {
    id: 'd_gain_nv', name: 'Muscle gain · non-veg', goal: 'gain', veg: false, kcal: 3000, protein: 165,
    meals: [
      { time: '7:00 am', name: 'Breakfast', items: '4 whole eggs, 3 dosas, chutney' },
      { time: '10:30 am', name: 'Mid-morning', items: 'Banana shake with peanut butter' },
      { time: '1:30 pm', name: 'Lunch', items: '200 g chicken, 1.5 cups rice, dal, curd' },
      { time: '5:00 pm', name: 'Post-workout', items: 'Whey + milk, 2 bananas' },
      { time: '9:00 pm', name: 'Dinner', items: 'Mutton/chicken curry, 3 chapatis, salad' },
    ],
  },
]

export const TEMPLATES = ['Push', 'Pull', 'Legs'] as const
export const EXERCISES: Record<(typeof TEMPLATES)[number], string[]> = {
  Push: ['Flat bench press', 'Incline dumbbell press', 'Seated lateral raise', 'Cable fly', 'Rope pushdown'],
  Pull: ['Lat pulldown', 'Seated cable row', 'Dumbbell row', 'Face pull', 'Preacher curl'],
  Legs: ['Back squat', 'Leg press', 'Romanian deadlift', 'Leg extension', 'Standing calf raise'],
}

export const AUTOMATIONS: Automation[] = [
  {
    id: 'a_renew7', gymId: G, name: 'Renewal reminder', when: '7 days before membership ends', channel: 'WhatsApp', enabled: true, sent30d: 41,
    outcome: 'Most renewals now come in before the expiry date',
    templates: {
      en: 'Hi {name}, your HyperX membership ends on {date}. Renew now and keep your streak going 💪 Pay by UPI: {link}',
      kn: 'ನಮಸ್ಕಾರ {name}, ನಿಮ್ಮ HyperX ಸದಸ್ಯತ್ವ {date} ರಂದು ಮುಗಿಯುತ್ತದೆ. ಈಗಲೇ ನವೀಕರಿಸಿ 💪 UPI ಮೂಲಕ ಪಾವತಿಸಿ: {link}',
      hi: 'नमस्ते {name}, आपकी HyperX मेंबरशिप {date} को खत्म हो रही है। अभी रिन्यू करें 💪 UPI से पेमेंट करें: {link}',
    },
  },
  {
    id: 'a_renew1', gymId: G, name: 'Last-day nudge', when: '1 day before + on expiry day', channel: 'WhatsApp', enabled: true, sent30d: 18,
    outcome: 'Catches the people who ignored the first reminder',
    templates: {
      en: '{name}, your membership ends tomorrow. Tap to renew in 30 seconds: {link} — Team HyperX',
      kn: '{name}, ನಿಮ್ಮ ಸದಸ್ಯತ್ವ ನಾಳೆ ಮುಗಿಯುತ್ತದೆ. 30 ಸೆಕೆಂಡ್‌ನಲ್ಲಿ ನವೀಕರಿಸಿ: {link} — ಟೀಮ್ HyperX',
      hi: '{name}, आपकी मेंबरशिप कल खत्म हो रही है। 30 सेकंड में रिन्यू करें: {link} — टीम HyperX',
    },
  },
  {
    id: 'a_winback', gymId: G, name: 'Win-back offer', when: '10 days after membership lapsed', channel: 'WhatsApp', enabled: true, sent30d: 12,
    outcome: 'Brings lapsed members back with the current offer',
    templates: {
      en: 'Hey {name}, we miss you at HyperX! Come back this month with our offer: {offer}. Reply YES and we’ll hold a slot for you.',
      kn: 'ಹಾಯ್ {name}, HyperX ನಲ್ಲಿ ನಿಮ್ಮನ್ನು ಮಿಸ್ ಮಾಡ್ತಿದ್ದೀವಿ! ಈ ತಿಂಗಳ ಆಫರ್: {offer}. ಸ್ಲಾಟ್ ಬೇಕಾದರೆ YES ಎಂದು ಉತ್ತರಿಸಿ.',
      hi: 'हे {name}, HyperX में हम आपको मिस कर रहे हैं! इस महीने का ऑफर: {offer}. स्लॉट के लिए YES लिखें।',
    },
  },
  {
    id: 'a_missed', gymId: G, name: 'Missed you check-in', when: 'No visit for 10 days (active members)', channel: 'WhatsApp', enabled: true, sent30d: 23,
    outcome: 'Reaches members before they quietly quit',
    templates: {
      en: 'Hi {name}, haven’t seen you on the floor for {days} days. Everything okay? Coach {coach} has your next session ready. Reply with a time that works.',
      kn: 'ಹಾಯ್ {name}, {days} ದಿನಗಳಿಂದ ನೀವು ಜಿಮ್‌ಗೆ ಬಂದಿಲ್ಲ. ಎಲ್ಲಾ ಸರಿನಾ? ಕೋಚ್ {coach} ನಿಮ್ಮ ಮುಂದಿನ ಸೆಷನ್ ರೆಡಿ ಮಾಡಿದ್ದಾರೆ.',
      hi: 'हाय {name}, {days} दिनों से आप जिम नहीं आए। सब ठीक है? कोच {coach} ने आपका अगला सेशन तैयार रखा है।',
    },
  },
  {
    id: 'a_trial', gymId: G, name: 'Trial follow-up', when: '2 hours after a free trial visit', channel: 'WhatsApp', enabled: true, sent30d: 14,
    outcome: 'Turns trial visitors into paying members while they are still excited',
    templates: {
      en: 'Thanks for training with us today, {name}! Join this week and get the {offer} price. Want Coach {coach} to plan your first month?',
      kn: 'ಇಂದು ನಮ್ಮೊಂದಿಗೆ ತರಬೇತಿ ಪಡೆದಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದ {name}! ಈ ವಾರ ಸೇರಿ, {offer} ಬೆಲೆ ಪಡೆಯಿರಿ.',
      hi: 'आज हमारे साथ ट्रेनिंग के लिए धन्यवाद {name}! इस हफ्ते जॉइन करें और {offer} कीमत पाएं।',
    },
  },
  {
    id: 'a_review', gymId: G, name: 'Google review request', when: 'Day 30, or after a 10-visit streak', channel: 'WhatsApp', enabled: true, sent30d: 9,
    outcome: 'Grows your 5.0★ review count so more people find you on Google Maps',
    templates: {
      en: '{name}, 10 sessions strong! 🔥 If HyperX has helped you, a 1-minute Google review means the world to us: {link}',
      kn: '{name}, 10 ಸೆಷನ್ ಪೂರ್ಣ! 🔥 HyperX ನಿಮಗೆ ಇಷ್ಟವಾದರೆ, 1 ನಿಮಿಷದ Google ರಿವ್ಯೂ ಕೊಡಿ: {link}',
      hi: '{name}, 10 सेशन पूरे! 🔥 अगर HyperX पसंद आया तो 1 मिनट का Google रिव्यू दें: {link}',
    },
  },
  {
    id: 'a_receipt', gymId: G, name: 'Payment receipt + GST invoice', when: 'Right after every payment', channel: 'WhatsApp', enabled: true, sent30d: 37,
    outcome: 'No more paper receipts or “did I pay?” arguments',
    templates: {
      en: 'Payment received: {amount} for {plan}. Valid till {date}. Invoice {invoice}. Thank you, {name}! — HyperX Fitness',
      kn: 'ಪಾವತಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ: {plan} ಗೆ {amount}. {date} ವರೆಗೆ ಮಾನ್ಯ. ಇನ್‌ವಾಯ್ಸ್ {invoice}. ಧನ್ಯವಾದ {name}!',
      hi: 'पेमेंट मिला: {plan} के लिए {amount}. {date} तक वैध। इनवॉइस {invoice}. धन्यवाद {name}!',
    },
  },
  {
    id: 'a_bday', gymId: G, name: 'Birthday wish', when: 'On the member’s birthday, 8 am', channel: 'WhatsApp', enabled: true, sent30d: 11,
    outcome: 'Small touch members talk about',
    templates: {
      en: 'Happy birthday {name}! 🎂 Your steam session today is on us. — Team HyperX',
      kn: 'ಜನ್ಮದಿನದ ಶುಭಾಶಯಗಳು {name}! 🎂 ಇಂದು ನಿಮ್ಮ ಸ್ಟೀಮ್ ಸೆಷನ್ ಉಚಿತ. — ಟೀಮ್ HyperX',
      hi: 'जन्मदिन मुबारक {name}! 🎂 आज आपका स्टीम सेशन फ्री है। — टीम HyperX',
    },
  },
  {
    id: 'a_equip', gymId: G, name: 'Broken machine alert (to owner)', when: 'When a trainer reports a machine', channel: 'SMS', enabled: true, sent30d: 3,
    outcome: 'You hear about it before a member posts a bad review',
    templates: {
      en: 'HyperX alert: {machine} reported by {by}: "{note}"',
      kn: 'HyperX ಎಚ್ಚರಿಕೆ: {machine} ಬಗ್ಗೆ {by} ವರದಿ: "{note}"',
      hi: 'HyperX अलर्ट: {machine}, {by} ने रिपोर्ट किया: "{note}"',
    },
  },
]

export const DEMO_MEMBER_ID = 'm_demo'

export interface SeedState {
  seededOn: string
  plans: Plan[]
  members: Member[]
  payments: Payment[]
  leads: Lead[]
  staff: Staff[]
  pt: PTSession[]
  equipment: Equipment[]
  checkins: CheckIn[]
  messages: Message[]
  automations: Automation[]
  offers: Offer[]
  steam: SteamBooking[]
  workouts: WorkoutLog[]
  reviewCount: number
  reviewsAsked: number
}

export function buildSeed(): SeedState {
  const r = mulberry32(2027)
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length)]!
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const T = today()
  const phone = () => `9${int(100000000, 999999999)}`

  // ---------- staff ----------
  const staff: Staff[] = [
    { id: 's_roman', gymId: G, name: 'Roman Shiva', role: 'Head coach', phone: phone(), shift: 'Split', shiftHours: '5:30–10:30 am · 5–9 pm', salary: 32000, ptFee: PT_FEE, commissionPct: 40, real: true, attendance: {} },
    { id: 's_kiran', gymId: G, name: 'Kiran M.', role: 'Trainer', phone: phone(), shift: 'Morning', shiftHours: '5:30 am–1:30 pm', salary: 22000, ptFee: PT_FEE, commissionPct: 35, real: false, attendance: {} },
    { id: 's_meghana', gymId: G, name: 'Meghana R.', role: 'Trainer', phone: phone(), shift: 'Evening', shiftHours: '1–9 pm', salary: 22000, ptFee: PT_FEE, commissionPct: 35, real: false, attendance: {} },
    { id: 's_asha', gymId: G, name: 'Asha K.', role: 'Front desk', phone: phone(), shift: 'Split', shiftHours: '6–11 am · 4–9 pm', salary: 15000, ptFee: 0, commissionPct: 0, real: false, attendance: {} },
    { id: 's_manju', gymId: G, name: 'Manju', role: 'Housekeeping', phone: phone(), shift: 'Morning', shiftHours: '5–1 pm', salary: 12000, ptFee: 0, commissionPct: 0, real: false, attendance: {} },
  ]
  for (const s of staff) {
    for (let i = 29; i >= 0; i--) {
      const d = addDays(T, -i)
      if (i === 0) { s.attendance[d] = s.id === 's_meghana' ? 'A' : 'P'; continue }
      const v = r()
      s.attendance[d] = v < 0.06 ? 'L' : v < 0.09 ? 'A' : 'P'
    }
  }
  const trainers = staff.filter((s) => s.role === 'Head coach' || s.role === 'Trainer')

  // ---------- members ----------
  const members: Member[] = []
  const payments: Payment[] = []
  let inv = 1040
  const invoice = () => `HXF/26-27/${inv++}`
  const sources: LeadSource[] = ['Instagram', 'Instagram', 'Walk-in', 'Walk-in', 'Google', 'Referral', 'Referral']
  const modes: PayMode[] = ['UPI', 'UPI', 'UPI', 'Cash', 'Cash', 'Card']
  const N = 138
  for (let i = 0; i < N; i++) {
    const female = r() < 0.27
    const name = `${female ? pick(FIRST_F) : pick(FIRST_M)} ${pick(LAST)}`
    const pv = r()
    const plan = pv < 0.32 ? PLANS[0]! : pv < 0.55 ? PLANS[1]! : pv < 0.7 ? PLANS[2]! : pv < 0.94 ? PLANS[3]! : PLANS[4]!
    // spread end dates: some expired, many active, a band expiring within 7 days
    const bucket = r()
    let endOffset: number
    if (bucket < 0.2) endOffset = -int(1, 90) // lapsed: the win-back pool
    else if (bucket < 0.29) endOffset = int(0, 7) // expiring this week
    else endOffset = int(8, plan.months * 30)
    const endDate = addDays(T, endOffset)
    const startDate = addMonths(endDate, -plan.months)
    const goal: Goal = pick(['loss', 'loss', 'gain', 'gain', 'strength'] as const)
    const heightCm = female ? int(150, 170) : int(162, 186)
    const baseKg = Math.round((goal === 'loss' ? (female ? int(62, 84) : int(78, 102)) : female ? int(46, 60) : int(56, 74)))
    const weights = []
    for (let w = 8; w >= 0; w--) {
      const drift = goal === 'loss' ? w * 0.6 : goal === 'gain' ? -w * 0.35 : 0
      weights.push({ date: addDays(T, -w * 7 - int(0, 2)), kg: Math.round((baseKg + drift + (r() - 0.5)) * 10) / 10 })
    }
    const active = endOffset >= 0
    const lastVisitGap = !active ? -endOffset + int(0, 6) : r() < 0.12 ? int(10, 24) : int(0, 4)
    const pt = active && r() < 0.16
    const lang: Lang = r() < 0.3 ? 'kn' : r() < 0.15 ? 'hi' : 'en'
    const m: Member = {
      id: `m_${i}`, gymId: G, name, phone: phone(), gender: female ? 'F' : 'M', age: int(18, 46),
      planId: plan.id, startDate, endDate, goal, trainerId: pt ? pick(trainers).id : undefined, pt,
      lastVisit: addDays(T, -lastVisitGap), heightCm, weights,
      dietId: DIETS.find((d) => d.goal === (goal === 'strength' ? 'gain' : goal) && d.veg === r() < 0.45)?.id,
      birthday: `${String(int(1, 12)).padStart(2, '0')}-${String(int(1, 28)).padStart(2, '0')}`,
      joinedVia: pick(sources), lang,
    }
    members.push(m)
    // payment history: current + up to 2 earlier cycles
    let s = startDate
    for (let c = 0; c < 3 && daysBetweenSafe(s, T) < 200; c++) {
      if (s > T) break
      payments.push({ id: `pay_${i}_${c}`, gymId: G, memberId: m.id, planId: plan.id, amount: plan.price, mode: pick(modes), date: s, invoice: invoice(), kind: 'membership' })
      if (pt && c === 0) payments.push({ id: `ptp_${i}`, gymId: G, memberId: m.id, planId: plan.id, amount: PT_FEE, mode: 'UPI', date: addDays(s, 1), invoice: invoice(), kind: 'pt' })
      s = addMonths(s, -plan.months)
    }
  }
  // birthday today for one member (automation demo)
  const bd = parseDate(T)
  members[7]!.birthday = `${String(bd.getMonth() + 1).padStart(2, '0')}-${String(bd.getDate()).padStart(2, '0')}`

  // The member used for the /app demo
  const demo: Member = {
    id: DEMO_MEMBER_ID, gymId: G, name: 'Karthik Rao', phone: '9845012345', gender: 'M', age: 29,
    planId: 'p_12m', startDate: addDays(T, -96), endDate: addDays(T, 269), goal: 'loss', trainerId: 's_roman', pt: true,
    lastVisit: addDays(T, -1), heightCm: 176,
    weights: Array.from({ length: 13 }, (_, w) => ({ date: addDays(T, -(12 - w) * 7), kg: Math.round((86.4 - w * 0.58 + (w % 3 === 1 ? 0.3 : 0)) * 10) / 10 })),
    dietId: 'd_loss_nv', birthday: '08-14', joinedVia: 'Instagram', lang: 'en',
  }
  members.unshift(demo)
  payments.push({ id: 'pay_demo', gymId: G, memberId: demo.id, planId: 'p_12m', amount: 8999, mode: 'UPI', date: demo.startDate, invoice: invoice(), kind: 'membership' })

  // ---------- check-ins (last 28 days) ----------
  const checkins: CheckIn[] = []
  const now = new Date()
  const hourWeights = (h: number) => (h < 6 ? 0.6 : h < 9 ? 3.2 : h < 11 ? 1.4 : h < 16 ? 0.35 : h < 17 ? 0.9 : h < 20 ? 3.4 : 1.1)
  const sampleHour = () => {
    for (;;) {
      const h = OPEN_HOUR + r() * (CLOSE_HOUR - OPEN_HOUR - 0.5)
      if (r() * 3.4 < hourWeights(h)) return h
    }
  }
  let ci = 0
  for (const m of members) {
    const active = m.endDate >= T
    const freq = m.id === DEMO_MEMBER_ID ? 0.8 : active ? 0.25 + r() * 0.5 : 0.08
    const habitual = sampleHour()
    const lastGap = m.lastVisit ? Math.max(0, Math.round((parseDate(T).getTime() - parseDate(m.lastVisit).getTime()) / 86400000)) : 99
    for (let d = 27; d >= 0; d--) {
      if (d < lastGap) continue
      if (d !== lastGap && r() > freq) continue
      const day = parseDate(addDays(T, -d))
      if (day.getDay() === 0 && r() < 0.6) continue
      const h = Math.min(CLOSE_HOUR - 0.6, Math.max(OPEN_HOUR, habitual + (r() - 0.5) * 1.5))
      day.setHours(Math.floor(h), Math.floor((h % 1) * 60), int(0, 59))
      if (day > now) continue
      checkins.push({ id: `ci_${ci++}`, gymId: G, memberId: m.id, ts: day.toISOString(), via: pick(['QR', 'QR', 'Biometric', 'Desk'] as const) })
    }
  }
  // Make sure "in the gym now" looks alive if the demo is opened during hours
  const hNow = now.getHours() + now.getMinutes() / 60
  if (hNow > OPEN_HOUR && hNow < CLOSE_HOUR) {
    const busy = hourWeights(hNow)
    const k = Math.round(busy * 6 + 3)
    const active = members.filter((m) => m.endDate >= T)
    for (let i = 0; i < k; i++) {
      const m = active[int(0, active.length - 1)]!
      const ts = new Date(now.getTime() - int(3, 70) * 60000)
      if (checkins.some((c) => c.memberId === m.id && c.ts.slice(0, 10) === ts.toISOString().slice(0, 10))) continue
      checkins.push({ id: `ci_${ci++}`, gymId: G, memberId: m.id, ts: ts.toISOString(), via: 'QR' })
      m.lastVisit = T
    }
  }
  checkins.sort((a, b) => a.ts.localeCompare(b.ts))

  // ---------- leads ----------
  const leadNames = ['Suraj P.', 'Bhavya S.', 'Rehan A.', 'Tarun G.', 'Nisha K.', 'Vivek H.', 'Chandan R.', 'Pallavi M.', 'Aftab K.', 'Sagar N.', 'Lavanya B.', 'Sunil T.', 'Madhu G.', 'Rithvik S.', 'Uzma F.', 'Prateek J.', 'Sowmya D.', 'Ganesh V.']
  const stages: LeadStage[] = ['new', 'new', 'new', 'new', 'trial', 'trial', 'trial', 'visited', 'visited', 'visited', 'joined', 'joined', 'joined', 'joined', 'lost', 'lost', 'new', 'trial']
  const leadSrc: LeadSource[] = ['Instagram', 'Instagram', 'Instagram', 'Google', 'Walk-in', 'Website', 'Referral']
  const leadNotes = ['Wants evening batch', 'Asked about steam', 'Student, asked about quarterly', 'Back pain, wants a trainer', 'Coming with a friend', 'Saw the New Year post', 'Wants weight-gain diet', 'Ladies-time question', '']
  const leads: Lead[] = leadNames.map((name, i) => {
    const stage = stages[i]!
    const created = new Date(now.getTime() - int(1, 14 * 24) * 3600000)
    return {
      id: `l_${i}`, gymId: G, name, phone: phone(), source: pick(leadSrc), goal: pick(['loss', 'gain', 'strength'] as const), stage,
      createdAt: created.toISOString(),
      trialDate: stage === 'trial' ? addDays(T, int(0, 3)) : stage === 'visited' ? addDays(T, -int(0, 3)) : undefined,
      trialTime: stage === 'trial' || stage === 'visited' ? pick(['6:30 am', '7:00 am', '6:00 pm', '7:30 pm']) : undefined,
      note: pick(leadNotes) || undefined, followUps: stage === 'new' ? 0 : int(1, 3),
    }
  })

  // ---------- PT sessions ----------
  const pt: PTSession[] = []
  const ptMembers = members.filter((m) => m.pt && m.trainerId)
  let pti = 0
  for (const m of ptMembers) {
    for (let d = 13; d >= -2; d--) {
      if ((d + m.name.length) % 2) continue
      pt.push({ id: `pt_${pti++}`, gymId: G, trainerId: m.trainerId!, memberId: m.id, date: addDays(T, -d), time: pick(['6:00 am', '7:00 am', '8:00 am', '6:00 pm', '7:00 pm', '8:00 pm']), done: d > 0 })
    }
  }

  // ---------- equipment ----------
  const eq = (id: string, name: string, zone: Equipment['zone'], qty: number, boughtAgo: number, lastAgo: number, every: number, extra: Partial<Equipment> = {}): Equipment => ({
    id, gymId: G, name, zone, qty, bought: addDays(T, -boughtAgo), lastService: addDays(T, -lastAgo), serviceEveryDays: every, issues: [], ...extra,
  })
  const equipment: Equipment[] = [
    eq('e_tread', 'Treadmill', 'Cardio', 4, 700, 52, 60, { amcUntil: addDays(T, 18), vendor: 'FitServe Bengaluru', issues: [{ id: 'i1', date: addDays(T, -1), note: 'Treadmill 3 belt slipping above 10 km/h', by: 'Kiran M.' }] }),
    eq('e_spin', 'Spin bike', 'Cardio', 6, 520, 40, 90),
    eq('e_ellip', 'Cross trainer', 'Cardio', 2, 700, 95, 90),
    eq('e_rower', 'Air rower', 'CrossFit', 2, 300, 30, 120),
    eq('e_assault', 'Air bike', 'CrossFit', 2, 300, 30, 120),
    eq('e_smith', 'Smith machine', 'Strength', 1, 700, 70, 90),
    eq('e_cable', 'Cable crossover', 'Strength', 1, 700, 88, 90, { issues: [{ id: 'i2', date: addDays(T, -3), note: 'Left pulley cable fraying near the handle', by: 'Roman Shiva' }] }),
    eq('e_lat', 'Lat pulldown / low row', 'Strength', 2, 700, 35, 90),
    eq('e_legpress', 'Leg press 45°', 'Strength', 1, 700, 60, 90),
    eq('e_hack', 'Hack squat', 'Strength', 1, 420, 60, 90),
    eq('e_legext', 'Leg extension / curl', 'Strength', 1, 700, 98, 90),
    eq('e_pec', 'Pec deck', 'Strength', 1, 700, 20, 90),
    eq('e_shoulder', 'Seated lateral raise', 'Strength', 1, 300, 20, 90),
    eq('e_rack', 'Power rack', 'Free weights', 2, 700, 150, 180),
    eq('e_bench', 'Flat / incline benches', 'Free weights', 8, 700, 150, 180),
    eq('e_db', 'Dumbbells 2.5–50 kg', 'Free weights', 1, 700, 120, 180),
    eq('e_bar', 'Olympic barbells + plates', 'Free weights', 6, 700, 120, 180),
    eq('e_steam', 'Steam generator', 'Steam & showers', 1, 500, 26, 30, { amcUntil: addDays(T, 140), vendor: 'SteamTech Services' }),
    eq('e_shower', 'Showers + geysers', 'Steam & showers', 4, 700, 45, 60),
    eq('e_ac', 'Air conditioners', 'Facility', 4, 700, 80, 90, { amcUntil: addDays(T, 62), vendor: 'CoolCare' }),
    eq('e_ro', 'RO water dispenser', 'Facility', 1, 700, 29, 30),
  ]

  // ---------- messages (recent log) ----------
  const messages: Message[] = []
  const sampleMembers = members.slice(1, 30)
  const sampleBodies = [
    (n: string) => `Hi ${n.split(' ')[0]}, your HyperX membership ends on ${fmtShort(addDays(T, 5))}. Renew now and keep your streak going 💪 Pay by UPI: hyperx.link/pay`,
    (n: string) => `Payment received: ₹3,999 for Quarterly. Thank you, ${n.split(' ')[0]}! — HyperX Fitness`,
    (n: string) => `Hi ${n.split(' ')[0]}, haven’t seen you on the floor for 11 days. Everything okay? Coach Roman Shiva has your next session ready.`,
    (n: string) => `${n.split(' ')[0]}, 10 sessions strong! 🔥 If HyperX has helped you, a 1-minute Google review means the world to us: g.page/r/hyperx`,
  ]
  for (let i = 0; i < 22; i++) {
    const m = sampleMembers[i % sampleMembers.length]!
    const k = i % 4
    messages.push({
      id: `msg_${i}`, gymId: G, toId: m.id, toName: m.name, phone: m.phone, channel: 'WhatsApp',
      automationId: ['a_renew7', 'a_receipt', 'a_missed', 'a_review'][k], body: sampleBodies[k]!(m.name),
      ts: new Date(now.getTime() - (i * 97 + 20) * 60000).toISOString(), status: pick(['delivered', 'read', 'read', 'replied'] as const),
    })
  }

  // ---------- offer ----------
  const offers: Offer[] = [
    {
      id: 'o_ny27', gymId: G, title: 'New Year 2027 offer', line: 'Start 2027 stronger. Limited slots.', planIds: ['p_12m', 'p_24m'],
      prices: { p_12m: 8999, p_24m: 14999 }, endsAt: addDays(T, 19), slotsTotal: 50, slotsTaken: 37, active: true,
      audience: 'lapsed', sentTo: 64, createdAt: addDays(T, -4),
    },
  ]

  // ---------- steam ----------
  const steam: SteamBooking[] = []
  const slots = ['6:30 am', '7:00 am', '7:30 am', '8:00 am', '6:30 pm', '7:00 pm', '7:30 pm', '8:00 pm']
  for (let d = 0; d < 3; d++) {
    for (const t of slots) {
      const k = d === 0 ? int(0, 2) : int(0, 1)
      for (let j = 0; j < k; j++) steam.push({ id: `st_${d}_${t}_${j}`, gymId: G, memberId: members[int(1, 60)]!.id, date: addDays(T, d), time: t })
    }
  }

  // ---------- workouts for demo member ----------
  const workouts: WorkoutLog[] = []
  const base: Record<string, number> = { 'Flat bench press': 52.5, 'Incline dumbbell press': 20, 'Seated lateral raise': 7.5, 'Cable fly': 12.5, 'Rope pushdown': 20, 'Lat pulldown': 50, 'Seated cable row': 45, 'Dumbbell row': 22.5, 'Face pull': 15, 'Preacher curl': 15, 'Back squat': 70, 'Leg press': 140, 'Romanian deadlift': 60, 'Leg extension': 35, 'Standing calf raise': 50 }
  let wi = 0
  for (let d = 41; d >= 1; d--) {
    const day = parseDate(addDays(T, -d)).getDay()
    if (day === 0 || (d % 7 === 3)) continue
    const tpl = TEMPLATES[wi % 3]!
    const prog = Math.floor((41 - d) / 7) * 1.25
    const sets = EXERCISES[tpl].slice(0, 4).flatMap((ex) =>
      [0, 1, 2].map((s) => ({ exercise: ex, kg: Math.round((base[ex]! + prog * (base[ex]! > 40 ? 2 : 0.5)) * 2) / 2, reps: 12 - s * 2 + (s === 2 ? 0 : 0) })),
    )
    workouts.push({ id: `w_${wi}`, date: addDays(T, -d), day: tpl, sets })
    wi++
  }

  return {
    seededOn: T, plans: PLANS, members, payments, leads, staff, pt, equipment, checkins, messages,
    automations: AUTOMATIONS, offers, steam, workouts, reviewCount: 27, reviewsAsked: 9,
  }
}

function daysBetweenSafe(a: string, b: string) {
  return Math.abs((parseDate(b).getTime() - parseDate(a).getTime()) / 86400000)
}
function fmtShort(s: string) {
  const d = parseDate(s)
  return `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]}`
}
