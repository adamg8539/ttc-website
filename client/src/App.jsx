import { useEffect, useMemo, useState } from 'react'
import './App.css'
import Header from './components/Header'
import CoachesPage from './components/CoachesPage'
import BookingsPage from './components/BookingsPage'

function App() {
  const [hashRoute, setHashRoute] = useState(window.location.hash || '#/')

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = '#/'
    }

    const onHashChange = () => {
      setHashRoute(window.location.hash || '#/')
    }

    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const currentPath = useMemo(() => {
    const next = hashRoute.replace('#', '')
    return next || '/'
  }, [hashRoute])

  const isCoachesPage = currentPath === '/coaches'
  const isBookingsPage = currentPath === '/bookings'

  return (
    <div className="page-shell">
      <Header />

      <main>
        {isCoachesPage ? (
          <CoachesPage />
        ) : isBookingsPage ? (
          <BookingsPage />
        ) : (
          <>
            <section className="hero">
              <p className="eyebrow">WELCOME TO MTTC</p>
              <h1>Train harder. Play smarter. Belong here.</h1>
              <p className="hero-copy">
                A modern table tennis home for beginners, competitors, and
                families. Discover high-performance coaching, flexible
                memberships, and premium courts built for your next level.
              </p>
              <div className="hero-actions">
                <a href="#" className="btn btn-primary">
                  Explore Programs
                </a>
                <a href="#" className="btn btn-secondary">
                  View Memberships
                </a>
              </div>
            </section>

            <section className="info-grid" aria-label="Quick highlights">
              <article className="info-card">
                <h2>Elite Programs</h2>
                <p>
                  Youth academies, private coaching, and advanced training
                  blocks.
                </p>
              </article>
              <article className="info-card">
                <h2>Flexible Memberships</h2>
                <p>Choose monthly plans that fit your schedule and skill goals.</p>
              </article>
              <article className="info-card">
                <h2>Competition Courts</h2>
                <p>
                  Professional-grade floors, lighting, and tournament-ready
                  tables.
                </p>
              </article>
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default App
