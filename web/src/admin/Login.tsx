import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { LogoFull } from '../components/Logo'
import { Button } from '../components/ui'
import { DEMO_KEY } from './AdminLayout'

export default function AdminLogin() {
  const nav = useNavigate()
  const loc = useLocation() as { state?: { from?: string } }
  const enter = () => {
    // DEVELOPMENT ONLY — demo gate, not authentication.
    sessionStorage.setItem(DEMO_KEY, '1')
    nav(loc.state?.from && loc.state.from !== '/admin/login' ? loc.state.from : '/admin', { replace: true })
  }
  return (
    <div className="min-h-dvh grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="relative hidden lg:block overflow-hidden">
        <img src="/img/deadlift.jpg" alt="" className="absolute inset-0 size-full object-cover object-[50%_30%] photo-tint opacity-70" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,11,13,.2),#0A0B0D)]" />
        <p className="absolute left-10 bottom-10 display text-[64px] max-w-[9ch]">Run the floor, not the paperwork.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-[400px]">
          <LogoFull width={168} className="-ml-2" />
          <h1 className="text-[32px] font-semibold leading-tight mt-4">HyperX owner app</h1>
          <p className="text-smoke mt-2">Renewals, enquiries, trainers, equipment and WhatsApp reminders for HyperX Fitness, Jayanagar, all in one place.</p>
          <p className="lg:hidden mt-5 rounded-[10px] border border-hyper/40 bg-hyper/10 p-3 text-sm"><b>Tip:</b> open this link on a laptop or computer for the full owner experience. It works on a phone too.</p>
          <Button variant="primary" size="lg" className="w-full mt-8" onClick={enter} autoFocus>
            Enter the owner demo <ArrowRight size={18} />
          </Button>
          <p className="text-xs text-smoke mt-4 leading-relaxed">
            <span className="text-warn font-semibold">DEVELOPMENT ONLY — NOT SECURE FOR PRODUCTION.</span> This demo has no password. It runs on sample members and does not send real messages. The live version would use OTP login for the owner and each staff member, with role-based access.
          </p>
        </div>
      </div>
    </div>
  )
}
