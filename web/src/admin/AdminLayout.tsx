import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, RefreshCcw, Megaphone, Star, UserPlus, Users, ScanLine, IdCard, Dumbbell, Flame, MessageCircle, BarChart3, Menu, X, ExternalLink, RotateCcw, Smartphone, Monitor,
} from 'lucide-react'
import { Logo } from '../components/Logo'
import { useStore } from '../lib/store'
import { daysFromToday } from '../lib/date'
import { equipStatus } from '../lib/selectors'
import { cx } from '../components/ui'

export const DEMO_KEY = 'hx-demo-owner'

function useBadges() {
  const members = useStore((s) => s.members)
  const leads = useStore((s) => s.leads)
  const equipment = useStore((s) => s.equipment)
  return {
    renewals: members.filter((m) => { const d = daysFromToday(m.endDate); return d >= -30 && d <= 7 }).length,
    leads: leads.filter((l) => l.stage === 'new').length,
    equipment: equipment.filter((e) => equipStatus(e) === 'broken').length,
  }
}

type NavItem = { to: string; label: string; icon: typeof Users; end?: boolean; badge?: 'renewals' | 'leads' | 'equipment' }
const NAV: { group: string; items: NavItem[] }[] = [
  { group: 'Run the day', items: [
    { to: '/admin', label: 'Today', icon: LayoutDashboard, end: true },
    { to: '/admin/renewals', label: 'Renewals & fees', icon: RefreshCcw, badge: 'renewals' },
    { to: '/admin/leads', label: 'Enquiries', icon: UserPlus, badge: 'leads' },
    { to: '/admin/checkins', label: 'Check-ins', icon: ScanLine },
  ] },
  { group: 'Grow', items: [
    { to: '/admin/offers', label: 'Offer builder', icon: Megaphone },
    { to: '/admin/reviews', label: 'Google reviews', icon: Star },
    { to: '/admin/messages', label: 'WhatsApp automations', icon: MessageCircle },
  ] },
  { group: 'Manage', items: [
    { to: '/admin/members', label: 'Members', icon: Users },
    { to: '/admin/staff', label: 'Trainers & staff', icon: IdCard },
    { to: '/admin/equipment', label: 'Equipment', icon: Dumbbell, badge: 'equipment' },
    { to: '/admin/steam', label: 'Steam room', icon: Flame },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  ] },
]

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const b = useBadges()
  return (
    <nav aria-label="Admin" className="flex flex-col gap-5 py-4">
      {NAV.map((g) => (
        <div key={g.group}>
          <p className="px-4 pb-1.5 text-xs font-semibold text-smoke/80">{g.group}</p>
          <ul>
            {g.items.map((it) => {
              const count = it.badge ? b[it.badge] : 0
              return (
                <li key={it.to}>
                  <NavLink
                    to={it.to}
                    end={it.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cx(
                        'relative flex items-center gap-3 h-10 mx-2 px-2.5 rounded text-[15px] transition-colors duration-150',
                        isActive ? 'bg-rack text-chalk font-semibold before:absolute before:-left-2 before:top-2 before:bottom-2 before:w-[3px] before:bg-hyper before:rounded-r' : 'text-smoke hover:text-chalk hover:bg-rack/60',
                      )
                    }
                  >
                    <it.icon size={18} strokeWidth={1.75} />
                    <span className="flex-1">{it.label}</span>
                    {count > 0 && <span className={cx('num text-sm px-1.5 rounded', it.badge === 'equipment' ? 'text-blaze' : 'text-chalk bg-line')}>{count}</span>}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function DesktopHint() {
  const [hidden, setHidden] = useState(() => sessionStorage.getItem('hx-hint-desktop') === '1')
  if (hidden) return null
  return (
    <div className="lg:hidden flex items-start gap-3 mx-4 sm:mx-6 mt-4 rounded-[10px] border border-hyper/40 bg-hyper/10 p-3.5">
      <Monitor size={20} className="text-hyper shrink-0 mt-0.5" />
      <p className="flex-1 text-sm leading-snug"><b>Best on a laptop or computer.</b> The owner app works on a phone too, but the dashboards, enquiry board and reports are designed for a bigger screen.</p>
      <button aria-label="Dismiss" onClick={() => { sessionStorage.setItem('hx-hint-desktop', '1'); setHidden(true) }} className="grid place-items-center size-8 -m-1 text-smoke hover:text-chalk"><X size={16} /></button>
    </div>
  )
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const reset = useStore((s) => s.resetDemo)
  const toast = useStore((s) => s.toast)
  const loc = useLocation()
  if (typeof window !== 'undefined' && !sessionStorage.getItem(DEMO_KEY)) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      {/* desktop sidebar */}
      <aside className="hidden lg:flex flex-col sticky top-0 h-dvh border-r border-line bg-plate">
        <div className="px-4 pt-5 pb-3"><Link to="/admin"><Logo /></Link></div>
        <div className="flex-1 overflow-y-auto"><Nav /></div>
        <SideFoot onReset={() => { reset(); toast({ title: 'Demo reset', body: 'Fresh sample data loaded.', tone: 'info' }) }} />
      </aside>

      {/* mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4 bg-plate/95 backdrop-blur border-b border-line">
        <Link to="/admin"><Logo sub={false} /></Link>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid place-items-center size-11 -mr-2 text-chalk"><Menu size={22} /></button>
      </header>
      {open && (
        <div className="lg:hidden fixed inset-0 z-40">
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-y-0 left-0 w-[min(300px,86vw)] bg-plate border-r border-line flex flex-col animate-[slidein_240ms_var(--ease-snap)]">
            <div className="flex items-center justify-between px-4 h-14 border-b border-line">
              <Logo sub={false} />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid place-items-center size-11 -mr-2"><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto"><Nav onNavigate={() => setOpen(false)} /></div>
            <SideFoot onReset={() => { reset(); setOpen(false) }} />
          </div>
        </div>
      )}

      <main className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 sm:px-6 py-2 text-xs text-smoke border-b border-line bg-iron">
          <span className="font-semibold text-warn">DEVELOPMENT ONLY — NOT SECURE FOR PRODUCTION</span>
          <span>Owner demo with sample data. No real messages or payments.</span>
        </div>
        <DesktopHint />
        <div className="px-4 sm:px-6 lg:px-8 py-5 sm:py-7 max-w-[1280px]">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

function SideFoot({ onReset }: { onReset: () => void }) {
  return (
    <div className="border-t border-line p-3 grid gap-1 text-sm">
      <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 h-9 px-2 rounded text-smoke hover:text-chalk hover:bg-rack"><ExternalLink size={16} /> Open the website</a>
      <a href="/app" target="_blank" rel="noreferrer" className="flex items-center gap-2 h-9 px-2 rounded text-smoke hover:text-chalk hover:bg-rack"><Smartphone size={16} /> Open member app</a>
      <button onClick={onReset} className="flex items-center gap-2 h-9 px-2 rounded text-smoke hover:text-chalk hover:bg-rack text-left"><RotateCcw size={16} /> Reset demo data</button>
    </div>
  )
}

/** Shared page header for admin screens. */
export function PageHead({ title, sub, actions }: { title: string; sub?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-semibold leading-tight tracking-tight">{title}</h1>
        {sub && <p className="text-smoke mt-1 max-w-[70ch]">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
