
import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import CinemaHall from '../components/3d/CinemaHall'
import { api } from '../api'
import { useAuth } from '../auth/AuthContext'
import './Pages.css'

export default function Booking() {
  const { movieId } = useParams()
  const { user } = useAuth()
  const location = useLocation()

  const [movie, setMovie] = useState(null)
  const [status, setStatus] = useState('loading')
  const [time, setTime] = useState('')
  const [showDate, setShowDate] = useState('')
  const [bookingDates, setBookingDates] = useState([])
  const [datesLoading, setDatesLoading] = useState(true)
  const [takenSeats, setTakenSeats] = useState([])
  const [selectedSeats, setSelectedSeats] = useState([])
  const [seatsLoading, setSeatsLoading] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [confirmed, setConfirmed] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const price = movie?.price ?? 150
  const total = selectedSeats.length * price

  useEffect(() => {
    let cancelled = false

    api.getBookingDates()
      .then(dates => {
        if (cancelled) return

        if (!Array.isArray(dates) || dates.length === 0) {
          throw new Error('No booking dates are available.')
        }

        setBookingDates(dates)
        setShowDate(dates[0])
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.message || 'Unable to load booking dates.')
        }
      })
      .finally(() => {
        if (!cancelled) setDatesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    setStatus('loading')
    setMovie(null)
    setError('')

    if (!movieId || !Number.isInteger(Number(movieId)) || Number(movieId) <= 0) {
      setError('Invalid movie ID.')
      setStatus('error')
      return
    }

    api.getMovie(movieId)
      .then(m => {
        if (cancelled) return

        if (!m || !Number.isInteger(Number(m.id)) || Number(m.id) <= 0) {
          throw new Error('Movie data has an invalid ID.')
        }

        setMovie(m)
        setTime(m.showtimes?.[2] || m.showtimes?.[0] || '')
        setStatus('ready')
      })
      .catch(err => {
        if (cancelled) return

        setError(err.message || 'Unable to load movie.')
        setStatus(err.status === 404 ? 'missing' : 'error')
      })

    return () => {
      cancelled = true
    }
  }, [movieId])

  useEffect(() => {
    if (!movie?.id || !showDate || !time) return

    let cancelled = false

    setSeatsLoading(true)
    setTakenSeats([])
    setSelectedSeats([])
    setConfirmed(null)

    api.getTakenSeats(movie.id, showDate, time)
      .then(seats => {
        if (!cancelled) setTakenSeats(seats)
      })
      .catch(err => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setSeatsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [movie, showDate, time])

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    )
  }

  if (status === 'loading') {
    return (
      <main className="booking-page">
        <p className="muted">Loading...</p>
      </main>
    )
  }

  if (status === 'missing') {
    return (
      <main className="booking-page">
        <h2>Movie not found</h2>
        <Link to="/">Back to movies</Link>
      </main>
    )
  }

  if (status === 'error') {
    return (
      <main className="booking-page">
        <h2>Something went wrong</h2>
        <p className="notice error">{error}</p>
        <Link to="/">Back to movies</Link>
      </main>
    )
  }

  const formatDate = date =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    })

  async function confirmBooking(e) {
    e.preventDefault()

    const validMovieId = Number(movie?.id ?? movieId)

    if (!Number.isInteger(validMovieId) || validMovieId <= 0) {
      setError('Invalid movie ID. Please reload the page.')
      return
    }

    if (!showDate || !time || !name.trim() || !email.trim() || selectedSeats.length === 0) {
      setError(
        'Please select a date, showtime, enter your name and email, and select at least one seat.'
      )
      return
    }

    setBusy(true)
    setError('')

    try {
      const booking = await api.book({
        movieId: validMovieId,
        showDate,
        time,
        seats: selectedSeats,
        name: name.trim(),
        email: email.trim()
      })

      setConfirmed(booking)
      setSelectedSeats([])

      const updatedSeats = await api.getTakenSeats(
        validMovieId,
        showDate,
        time
      )

      setTakenSeats(updatedSeats)
    } catch (err) {
      setError(err.message || 'Unable to complete booking.')

      if (err.status === 409 && err.data?.taken) {
        setTakenSeats(err.data.taken)
        setSelectedSeats(old =>
          old.filter(seat => !err.data.taken.includes(seat))
        )
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="booking-page">
      <Link to="/" className="back-link">
        ← Back to movies
      </Link>

      <div className="booking-title">
        <div>
          <p className="eyebrow">YOUR MOVIE NIGHT</p>
          <h1>{movie.title}</h1>
          <p className="muted">
            {movie.genre} · {movie.duration} min · {movie.language}
          </p>
        </div>

        <img src={movie.poster} alt={movie.title} />
      </div>

      <section className="booking-section">
        <p className="eyebrow">01 — SELECT A DATE</p>
        <h2>Choose your date</h2>

        {datesLoading ? (
          <p className="muted">Loading available dates...</p>
        ) : bookingDates.length > 0 ? (
          <div className="showtime-list">
            {bookingDates.map(date => (
              <button
                key={date}
                type="button"
                onClick={() => {
                  setShowDate(date)
                  setError('')
                }}
                className={`showtime ${showDate === date ? 'active' : ''}`}
              >
                {formatDate(date)}
              </button>
            ))}
          </div>
        ) : (
          <p className="notice error">
            Unable to load dates. {error}
          </p>
        )}

        {showDate && (
          <p className="muted">
            Selected date: {formatDate(showDate)}
          </p>
        )}
      </section>

      <section className="booking-section">
        <p className="eyebrow">02 — SELECT A SHOWTIME</p>
        <h2>Choose your show</h2>

        <div className="showtime-list">
          {movie.showtimes.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTime(t)
                setConfirmed(null)
                setError('')
              }}
              className={`showtime ${time === t ? 'active' : ''}`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="booking-section">
        <p className="eyebrow">03 — PICK YOUR SEATS</p>
        <h2>Choose your seats in 3D</h2>

        <div className="seat-legend">
          <span><i></i> Available</span>
          <span><i className="legend-selected"></i> Selected</span>
          <span><i className="legend-booked"></i> Occupied</span>
        </div>

        {seatsLoading ? (
          <p className="muted">Loading theatre seats...</p>
        ) : (
          <CinemaHall
            occupiedSeats={takenSeats}
            selectedSeats={selectedSeats}
            onSelectionChange={seats => {
              setSelectedSeats(seats)
              setConfirmed(null)
              setError('')
            }}
            maxSeats={8}
          />
        )}

        <p className="muted">
          Drag to rotate the theatre. Scroll to zoom. Select up to 8 seats.
        </p>
      </section>

      <section className="booking-section checkout-section">
        <p className="eyebrow">04 — CONFIRM YOUR BOOKING</p>
        <h2>Your details</h2>

        <form onSubmit={confirmBooking}>
          <div className="customer-fields">
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Full name"
              required
            />

            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email address"
              required
            />
          </div>

          <div className="booking-total">
            <div>
              <span>{selectedSeats.length} seat(s) selected</span>
              <strong>₹{total}</strong>
              <small>
                ₹{price} per ticket · No payment is collected
              </small>
            </div>

            <button
              className="primary-btn"
              type="submit"
              disabled={
                busy ||
                seatsLoading ||
                datesLoading ||
                !showDate ||
                !time ||
                !selectedSeats.length
              }
            >
              {busy ? 'Booking...' : 'Confirm booking ↗'}
            </button>
          </div>
        </form>

        {error && <p className="notice error">{error}</p>}

        {confirmed && (
          <div className="confirmation">
            <p className="eyebrow">BOOKING CONFIRMED</p>
            <h3>You're all set, {confirmed.name}!</h3>
            <p>
              Booking reference: <strong>{confirmed.reference}</strong>
            </p>
            <p>
              {confirmed.movie} · {formatDate(confirmed.showDate)} · {confirmed.time}
            </p>
            <p>Seats: {confirmed.seats.join(', ')}</p>
            <strong>Total: ₹{confirmed.total}</strong>
            <small>Saved to your account. No payment was collected.</small>
          </div>
        )}
      </section>
    </main>
  )
}
