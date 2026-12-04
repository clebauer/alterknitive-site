import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import EventsPage from './pages/EventsPage'
import GetInvolvedPage from './pages/GetInvolvedPage'
import DonatePage from './pages/DonatePage'
import ResourcesPage from './pages/ResourcesPage'
import LandingPage from './pages/LandingPage'

// LOCAL-ONLY: the admin page exists only under `npm run dev`.
// in a production build import.meta.env.DEV is false, so this is removed from the bundle entirely.
const AdminCounts = import.meta.env.DEV ? lazy(() => import('./features/admin/AdminCounts')) : null

const adminRoute = AdminCounts && (
  <Route
    path="/admin"
    element={
      <Suspense fallback={null}>
        <AdminCounts />
      </Suspense>
    }
  />
)

// TEMPORARY: when VITE_LANDING_ONLY is "true" (set in Vercel for Production only),
// the whole site is just the one landing page, at every URL.
// locally and on preview deploys it's unset, so you get the full site.
const landingOnly = import.meta.env.VITE_LANDING_ONLY === 'true'

export default function App() {
  if (landingOnly) {
    return (
      <Routes>
        {adminRoute}
        <Route element={<Layout landing />}>
          <Route path="*" element={<LandingPage />} />
        </Route>
      </Routes>
    )
  }

  return (
    <Routes>
      {adminRoute}

      {/* preview the landing page exactly as it'll look live */}
      <Route path="/landing" element={<Layout landing />}>
        <Route index element={<LandingPage />} />
      </Route>

      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/get-involved" element={<GetInvolvedPage />} />
        <Route path="/donate" element={<DonatePage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="*" element={<HomePage />} />
      </Route>
    </Routes>
  )
}