import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useStore } from './lib/store'
import { Toasts, PhonePreview } from './components/Overlays'
import Site from './site/Site'
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const AdminLogin = lazy(() => import('./admin/Login'))
const Today = lazy(() => import('./admin/Today'))
const Renewals = lazy(() => import('./admin/Renewals'))
const Offers = lazy(() => import('./admin/Offers'))
const Reviews = lazy(() => import('./admin/Reviews'))
const Leads = lazy(() => import('./admin/Leads'))
const Members = lazy(() => import('./admin/Members'))
const MemberDetail = lazy(() => import('./admin/MemberDetail'))
const CheckIns = lazy(() => import('./admin/CheckIns'))
const StaffPage = lazy(() => import('./admin/Staff'))
const EquipmentPage = lazy(() => import('./admin/Equipment'))
const Steam = lazy(() => import('./admin/Steam'))
const Messages = lazy(() => import('./admin/Messages'))
const Reports = lazy(() => import('./admin/Reports'))
const MemberLayout = lazy(() => import('./member/MemberLayout'))
const MHome = lazy(() => import('./member/Home'))
const MWorkout = lazy(() => import('./member/Workout'))
const MProgress = lazy(() => import('./member/Progress'))
const MDiet = lazy(() => import('./member/Diet'))
const MBook = lazy(() => import('./member/Book'))

/** Keep tabs in sync: book a trial on the site tab, watch it land in the admin tab. */
function useCrossTabSync() {
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'hyperx-demo-v1') void useStore.persist.rehydrate()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
}

export default function App() {
  useCrossTabSync()
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="min-h-dvh grid place-items-center text-smoke">Loading…</div>}>
      <Routes>
        <Route path="/" element={<Site />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Today />} />
          <Route path="renewals" element={<Renewals />} />
          <Route path="offers" element={<Offers />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="leads" element={<Leads />} />
          <Route path="members" element={<Members />} />
          <Route path="members/:id" element={<MemberDetail />} />
          <Route path="checkins" element={<CheckIns />} />
          <Route path="staff" element={<StaffPage />} />
          <Route path="equipment" element={<EquipmentPage />} />
          <Route path="steam" element={<Steam />} />
          <Route path="messages" element={<Messages />} />
          <Route path="reports" element={<Reports />} />
        </Route>
        <Route path="/app" element={<MemberLayout />}>
          <Route index element={<MHome />} />
          <Route path="workout" element={<MWorkout />} />
          <Route path="progress" element={<MProgress />} />
          <Route path="diet" element={<MDiet />} />
          <Route path="book" element={<MBook />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      <Toasts />
      <PhonePreview />
    </BrowserRouter>
  )
}
