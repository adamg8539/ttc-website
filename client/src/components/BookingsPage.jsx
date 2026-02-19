import { useEffect, useMemo, useState } from 'react'
import './BookingsPage.css'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
const HOURLY_CAPACITY = 8

function startOfDay(date) {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

function addDays(date, amount) {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

function formatHour(hour) {
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const display = hour % 12 === 0 ? 12 : hour % 12
  return `${display}:00 ${suffix}`
}

const TIME_SLOTS = Array.from({ length: 13 }, (_, index) => {
  const hour = index + 9
  return { hour, label: formatHour(hour) }
})

function formatDateForApi(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseApiDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }

  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function getHourFromStartsAt(startsAt) {
  if (!startsAt) {
    return null
  }

  if (typeof startsAt === 'string') {
    const match = startsAt.match(/\b(\d{2}):\d{2}:\d{2}\b/)
    if (match) {
      return Number(match[1])
    }
  }

  const parsed = new Date(startsAt)
  if (Number.isNaN(parsed.getTime())) {
    return null
  }

  return parsed.getHours()
}

function BookingsPage() {
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()))
  const [now, setNow] = useState(() => new Date())
  const [bookingsByHour, setBookingsByHour] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  const isToday = useMemo(() => {
    const today = startOfDay(now)
    return selectedDate.getTime() === today.getTime()
  }, [selectedDate, now])

  const prettyDate = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(selectedDate),
    [selectedDate],
  )

  const queryDate = useMemo(() => formatDateForApi(selectedDate), [selectedDate])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchDayBookings() {
      try {
        setIsLoading(true)
        setError('')
        setBookingsByHour({})

        const response = await fetch(
          `${API_BASE_URL}/bookings/day?date=${queryDate}`,
          { signal: controller.signal },
        )

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const payload = await response.json()
        const rows = Array.isArray(payload.result) ? payload.result : []
        const grouped = {}

        for (const booking of rows) {
          const hour = getHourFromStartsAt(booking.starts_at)
          if (hour === null) {
            continue
          }
          grouped[hour] = (grouped[hour] || 0) + 1
        }

        setBookingsByHour(grouped)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load bookings right now. Please try again shortly.')
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchDayBookings()
    return () => controller.abort()
  }, [queryDate])

  return (
    <section className="bookings-section" aria-label="Bookings">
      <p className="eyebrow">BOOK A TABLE</p>
      <h1 className="bookings-title">Bookings</h1>
      <p className="bookings-copy">
        Choose a day and preview slots from 9:00 AM to 9:00 PM. Past time slots
        are disabled.
      </p>

      <div className="day-nav" aria-label="Booking date controls">
        <button
          type="button"
          className="day-nav-btn"
          onClick={() => setSelectedDate((current) => addDays(current, -1))}
        >
          Previous Day
        </button>
        <div className="day-label-wrap">
          <p className="day-label">{prettyDate}</p>
          <label className="calendar-trigger" aria-label="Open calendar">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M7 2h2v2h6V2h2v2h3v18H4V4h3V2Zm11 8H6v10h12V10Zm0-4H6v2h12V6Z" />
            </svg>
            <span className="sr-only">Select date</span>
            <input
              type="date"
              className="calendar-picker-input"
              value={queryDate}
              onChange={(event) => {
                const nextDate = parseApiDate(event.target.value)
                if (nextDate) {
                  setSelectedDate(startOfDay(nextDate))
                }
              }}
            />
          </label>
        </div>
        <button
          type="button"
          className="day-nav-btn"
          onClick={() => setSelectedDate((current) => addDays(current, 1))}
        >
          Next Day
        </button>
      </div>

      <div className="day-slots" role="list" aria-label={`Time slots for ${prettyDate}`}>
        {isLoading && <p className="bookings-state">Loading bookings...</p>}
        {!isLoading && error && <p className="bookings-error">{error}</p>}
        {TIME_SLOTS.map((slot) => {
          const slotDateTime = new Date(selectedDate)
          slotDateTime.setHours(slot.hour, 0, 0, 0)

          const bookedCount = bookingsByHour[slot.hour] || 0
          const freeCount = Math.max(HOURLY_CAPACITY - bookedCount, 0)
          const isBookedOut = bookedCount >= HOURLY_CAPACITY
          const isPastSlot = selectedDate < startOfDay(now) || (isToday && slotDateTime < now)
          const isDisabled = isPastSlot || isBookedOut
          let slotText = `${freeCount} slots free`

          if (isPastSlot) {
            slotText = 'Unavailable'
          } else if (isBookedOut) {
            slotText = 'Booked out'
          }

          return (
            <article className="slot-row" role="listitem" key={slot.label}>
              <p className="slot-row-time">{slot.label}</p>
              <button
                type="button"
                className={`slot-row-btn${!isPastSlot && isBookedOut ? ' slot-row-btn-booked' : ''}`}
                disabled={isDisabled}
              >
                {slotText}
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default BookingsPage
