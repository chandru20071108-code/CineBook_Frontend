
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

  // Load movie
  useEffect(() => {
    let cancelled = false

    setStatus('loading')
    setError('')

    api.getMovie(movieId)
      .then(m => {
        if (cancelled) return

        setMovie(m)
        setTime(m.showtimes[2] || m.showtimes[0] || '')
        setStatus('ready')
      })
      .catch(err => {
        if (cancelled) return

        setError(err.message)
        setStatus(err.status === 404 ? 'missing' : 'error')
      })

    return () => {
      cancelled = true
    }
  }, [movieId])

  // Load occupied seats whenever movie or showtime changes
  useEffect(() => {
    if (!movie || !time) return

    let cancelled = false

    setSeatsLoading(true)
    setTakenSeats([])
    setSelectedSeats([])
    setConfirmed(null)

    api.getTakenSeats(movie.id, time)
      .then(seats => {
        if (cancelled) return
        setTakenSeats(seats)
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
  }, [movie, time])

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (status === 'loading') {
    return <main className="booking-page"><p className="muted">Loading...</p></main>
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

  async function confirmBooking(e) {
    e.preventDefault()

    if (!name.trim() || !email.trim() || selectedSeats.length === 0) {
      setError('Please enter your name, email and select at least one seat.')
      return
    }

    setBusy(true)
    setError('')

    try {
      const booking = await api.book({
        movieId: movie.id,
        time,
        seats: selectedSeats,
        name: name.trim(),
        email: email.trim()
      })

      setConfirmed(booking)
      setSelectedSeats([])

      const updatedSeats = await api.getTakenSeats(movie.id, time)
      setTakenSeats(updatedSeats)
    } catch (err) {
      setError(err.message)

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
      <Link to="/" className="back-link">← Back to movies</Link>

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
        <p className="eyebrow">01 — SELECT A SHOWTIME</p>
        <h2>Choose your show</h2>

        <div className="showtime-list">
          {movie.showtimes.map(t => (
            <button
              key={t}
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
        <p className="eyebrow">02 — PICK YOUR SEATS</p>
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
        <p className="eyebrow">03 — CONFIRM YOUR BOOKING</p>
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
              disabled={busy || seatsLoading || selectedSeats.length === 0}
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
              {confirmed.movie} · {confirmed.time} · Seats {confirmed.seats.join(', ')}
            </p>
            <strong>Total: ₹{confirmed.total}</strong>
            <small>Saved to your account. No payment was collected.</small>
          </div>
        )}
      </section>
    </main>
  )
}
