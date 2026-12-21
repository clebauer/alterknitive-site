import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import LandingPage from './pages/LandingPage'

// VITE_LANDING_ONLY=true (set in Vercel for Production only) makes the live site
// the landing page at every URL, plus the password-protected /admin.
// it's read when the site is BUILT, so in that build the other pages below aren't
// just hidden: their code is left out of the site entirely.
// locally and on preview deploys it's unset, so you get the full site.
const landingOnly = import.meta.env.VITE_LANDING_ONLY === 'true'

const AdminCounts = lazy(() => import('./features/admin/AdminCounts'))

const adminRoute = (
  <Route
    path="/admin"
    element={
      <Suspense fallback={null}>
        <AdminCounts />
      </Suspense>
    }
  />
)

// full-site pages: only loaded when this isn't the landing-only build
const pages = landingOnly
  ? null
  : {
      Home: lazy(() => import('./pages/HomePage')),
      About: lazy(() => import('./pages/AboutPage')),
      Events: lazy(() => import('./pages/EventsPage')),
      GetInvolved: lazy(() => import('./pages/GetInvolvedPage')),
      Donate: lazy(() => import('./pages/DonatePage')),
      Resources: lazy(() => import('./pages/ResourcesPage')),
    }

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

  const { Home, About, Events, GetInvolved, Donate, Resources } = pages

  return (
    <Suspense fallback={null}>
      <Routes>
        {adminRoute}

        {/* preview the landing page exactly as it'll look live */}
        <Route path="/landing" element={<Layout landing />}>
          <Route index element={<LandingPage />} />
        </Route>

        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/events" element={<Events />} />
          <Route path="/get-involved" element={<GetInvolved />} />
          <Route path="/donate" element={<Donate />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </Suspense>
  )
}