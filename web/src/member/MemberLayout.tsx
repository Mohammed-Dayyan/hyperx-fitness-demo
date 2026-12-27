import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Home, Dumbbell, TrendingUp, Salad, CalendarClock, BellRing, QrCode, IndianRupee, Store, RefreshCw, Camera, X, Smartphone } from 'lucide-react'
import { LogoMark } from '../components/Logo'
import { cx } from '../components/ui'

const TABS = [
  { to: '/app', label: 'Home', icon: Home, end: true, what: 'Membership card, entry pass, check-in, streak and how busy the gym is right now.' },
  { to: '/app/workout', label: 'Workout', icon: Dumbbell, what: 'Today’s plan from Coach Roman. Last week’s weights are pre-filled, so members just tick sets.' },
  { to: '/app/progress', label: 'Progress', icon: TrendingUp, what: 'Weight chart towards the goal, BMI, and an attendance calendar.' },
  { to: '/app/diet', label: 'Diet', icon: Salad, what: 'The diet plan the trainer set, meal by meal, with calories and protein.' },
  { to: '/app/book', label: 'Book', icon: CalendarClock, what: 'Book a PT session or a steam slot. No more crowding at the steam room door.' },
]

const FULL = [
  { icon: Store, title: 'On the Play Store and App Store', body: 'Listed as “HyperX Fitness”, with your logo on members’ home screens.' },
  { icon: BellRing, title: 'Push notifications', body: 'Renewal reminders, new offers, and “your PT session is in 1 hour”.' },
  { icon: QrCode, title: 'Scan to enter', body: 'The entry pass is scanned at the front desk and feeds the live crowd meter on your website.' },
  { icon: IndianRupee, title: 'Renew inside the app', body: 'UPI payment in two taps, receipt and GST invoice sent automatically.' },
  { icon: RefreshCw, title: 'Synced with the owner app', body: 'Trainers update workouts and diets from their phone and members see it instantly.' },
  { icon: Camera, title: 'Progress photos', body: 'Private before/after photos and monthly body measurements.' },
]

/** Adds the install manifest only on the member app, so members can “Add to Home screen”. */
function useAppManifest() {
  useEffect(() => {
    const link = document.createElement('link')
    link.rel = 'manifest'
    link.href = '/app.webmanifest'
    document.head.appendChild(link)
    const prev = document.title
    document.title = 'HyperX Members · app preview'
    return () => { link.remove(); document.title = prev }
  }, [])
}

function MobileIntro() {
  const [open, setOpen] = useState(() => sessionStorage.getItem('hx-app-intro') !== '1')
  if (!open) return null
  const close = () => { sessionStorage.setItem('hx-app-intro', '1'); setOpen(false) }
  return (
    <div className="md:hidden fixed inset-0 z-50 flex items-end bg-black/70" role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="w-full max-h-[88dvh] overflow-y-auto rounded-t-[20px] bg-plate border-t border-line p-5 pb-[max(20px,env(safe-area-inset-bottom))] animate-[slideup_240ms_var(--ease-snap)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-hyper font-semibold text-sm">App preview</p>
            <h2 id="intro-title" className="display text-[40px] mt-1">Your members’ app</h2>
          </div>
          <button onClick={close} aria-label="Close" className="grid place-items-center size-10 -mr-2 text-smoke"><X size={20} /></button>
        </div>
        <p className="text-smoke mt-2">This is what HyperX members would have on their phones. You’re signed in as a sample member, Karthik, who is losing weight with Coach Roman.</p>
        <ul className="mt-5 space-y-3">
          {TABS.map((t) => (
            <li key={t.to} className="flex gap-3">
              <t.icon size={20} strokeWidth={1.75} className="text-hyper shrink-0 mt-0.5" />
              <span className="text-[15px]"><b>{t.label}.</b> <span className="text-smoke">{t.what}</span></span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-smoke flex gap-2"><Smartphone size={16} className="shrink-0 mt-0.5" /> In the full version this is a real app on the Play Store and App Store, with notifications and UPI renewals.</p>
        <button onClick={close} className="mt-5 w-full h-13 rounded bg-blaze text-white font-semibold text-[16px] active:scale-[0.98] transition-transform duration-150">Start exploring</button>
      </div>
    </div>
  )
}

/** On desktop the member app sits inside a phone frame, with notes either side explaining what the owner is looking at. */
export default function MemberLayout() {
  useAppManifest()
  return (
    <div className="min-h-dvh md:grid md:place-items-center md:py-8 md:bg-[radial-gradient(ellipse_at_top,#14161A,#0A0B0D_70%)]">
      {/* left: what this is + the five screens */}
      <aside className="hidden md:block fixed left-8 top-8 bottom-8 w-[min(300px,calc((100vw-430px)/2-48px))] overflow-y-auto">
        <p className="text-hyper font-semibold text-sm">App preview</p>
        <p className="display text-[44px] mt-1">Your members’ app</p>
        <p className="text-smoke mt-3 text-[15px]">This is what HyperX members would have on their phones. You’re signed in as a sample member, Karthik R., who is losing weight with Coach Roman.</p>
        <ul className="mt-6 space-y-1">
          {TABS.map((t) => (
            <li key={t.to}>
              <NavLink to={t.to} end={t.end} className={({ isActive }) => cx('block rounded-[10px] p-3 transition-colors duration-150', isActive ? 'bg-rack' : 'hover:bg-rack/60')}>
                {({ isActive }) => (
                  <>
                    <span className={cx('flex items-center gap-2 font-semibold', isActive && 'text-hyper')}><t.icon size={17} strokeWidth={1.75} /> {t.label}</span>
                    <span className="block text-sm text-smoke mt-1 leading-snug">{t.what}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
        <a href="/admin" className="inline-block mt-5 text-sm text-hyper hover:underline">← Back to the owner app</a>
      </aside>

      {/* right: what the full version adds */}
      <aside className="hidden lg:block fixed right-8 top-8 bottom-8 w-[min(300px,calc((100vw-430px)/2-48px))] overflow-y-auto">
        <p className="font-semibold">In the full version</p>
        <ul className="mt-4 space-y-4">
          {FULL.map((f) => (
            <li key={f.title} className="flex gap-3">
              <span className="grid place-items-center size-9 rounded bg-hyper/12 text-hyper shrink-0"><f.icon size={18} strokeWidth={1.75} /></span>
              <span>
                <span className="block font-semibold text-[15px]">{f.title}</span>
                <span className="block text-sm text-smoke leading-snug mt-0.5">{f.body}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-smoke rounded-[10px] border border-line p-3">Everything here is connected to the owner app. Tap “Check in now” and it appears on the owner’s Check-ins screen.</p>
      </aside>

      <div className="relative mx-auto w-full md:w-[390px] md:h-[min(844px,calc(100dvh-64px))] md:rounded-[44px] md:border-[10px] md:border-[#22252b] md:shadow-[0_30px_80px_rgba(0,0,0,.7)] md:overflow-hidden bg-iron flex flex-col min-h-dvh md:min-h-0">
        <header className="flex items-center justify-between px-5 pt-4 pb-2">
          <span className="inline-flex items-center gap-2"><LogoMark size={26} /><span className="display text-lg">Hyper<span className="text-hyper">X</span></span></span>
          <span className="text-xs text-smoke rounded border border-line px-1.5 py-0.5">App preview · sample data</span>
        </header>
        <div className="flex-1 overflow-y-auto px-5 pb-24 md:pb-20">
          <Outlet />
        </div>
        <nav aria-label="Member" className="fixed md:absolute z-20 bottom-0 inset-x-0 grid grid-cols-5 border-t border-line bg-plate/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => cx('flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition-colors duration-150', isActive ? 'text-hyper' : 'text-smoke hover:text-chalk')}>
              <t.icon size={20} strokeWidth={1.75} />
              {t.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <MobileIntro />
    </div>
  )
}
