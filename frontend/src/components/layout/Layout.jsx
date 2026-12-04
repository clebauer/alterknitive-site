import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'

// jump to the top on every page change (React Router keeps your scroll position otherwise)
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function Layout({ landing = false }) {
  return (
    <>
      <ScrollToTop />
      <Header landing={landing} />
      <main>
        <Outlet />
      </main>
      <Footer landing={landing} />
    </>
  )
}