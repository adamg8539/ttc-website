import { useEffect, useMemo, useState } from 'react'
import './CoachesPage.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

function getCoachImageUrl(photoFileName) {
  if (!photoFileName) {
    return ''
  }

  if (typeof photoFileName === 'string' && /^https?:\/\//i.test(photoFileName)) {
    return photoFileName
  }

  let normalized = String(photoFileName).trim().replace(/\\/g, '/')
  normalized = normalized.replace(/^\.?\/*/, '')
  normalized = normalized.replace(/^images\//, '')

  if (!normalized) {
    return ''
  }

  if (normalized.includes('/')) {
    return `${API_BASE_URL}/images/${normalized}`
  }

  return `${API_BASE_URL}/images/coaches/${normalized}`
}

function CoachesPage() {
  const [coaches, setCoaches] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const endpoint = useMemo(() => `${API_BASE_URL}/coaches/get-coaches`, [])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchCoaches() {
      try {
        setIsLoading(true)
        setError('')

        const response = await fetch(endpoint, { signal: controller.signal })

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const payload = await response.json()
        setCoaches(Array.isArray(payload.result) ? payload.result : [])
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load coaches right now. Please try again shortly.')
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchCoaches()

    return () => controller.abort()
  }, [endpoint])

  return (
    <section className="coaches-section" aria-label="Coaches">
      <p className="eyebrow">MEET OUR TEAM</p>
      <h1 className="coaches-title">Coaches</h1>

      {isLoading && <p className="coaches-state">Loading coaches...</p>}

      {!isLoading && error && <p className="coaches-error">{error}</p>}

      {!isLoading && !error && coaches.length === 0 && (
        <p className="coaches-state">No coaches available yet.</p>
      )}

      {!isLoading && !error && coaches.length > 0 && (
        <div className="coaches-grid">
          {coaches.map((coach) => {
            const photoUrl = getCoachImageUrl(coach.photo)

            return (
              <article key={coach.id} className="coach-card">
                <div className="coach-photo-wrap">
                  {photoUrl ? (
                    <img
                      className="coach-photo"
                      src={photoUrl}
                      alt={`${coach.first_name} ${coach.last_name}`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="coach-photo-placeholder">Photo coming soon</div>
                  )}
                </div>
                <h2>{coach.first_name} {coach.last_name}</h2>
                <p className="coach-description">
                  {coach.description || 'Professional MTTC coach focused on strong fundamentals and match-ready performance.'}
                </p>
                <button type="button" className="btn btn-primary coach-book-btn">
                  Book now
                </button>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default CoachesPage
