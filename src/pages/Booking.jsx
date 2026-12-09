import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth/AuthContext'
import './Pages.css'

const seatRows = ['A', 'B', 'C', 'D', 'E']
const seatNumbers = seatRows.flatMap(row => [1, 2, 3, 4, 5, 6, 7, 8].map(n => `${row}${n}`))

export default function Booking() {
  const { movieId } = useParams()
  const { user } = useAuth()
  const location = useLocation()
  const [movie, setMovie] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | missing | error
  const [time, setTime] = useState('')
  const [takenSeats, setTakenSeats] = useState([])
  const [selected, setSelected] = useState([])
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [confirmed, setConfirmed] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const price = movie?.price ?? 150
  const total = selected.length * price
  const booked = useMemo(() => new Set(takenSeats), [takenSeats])

  // load the movie
  useEffect(() => {
    let cancelled = false
    setStatus('loading')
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
    return () => { cancelled = true }
  }, [movieId])

  // load occupied seats whenever the movie / showtime changes
  useEffect(() => {
    if (!movie || !time) return
    let cancelled = false
    api.getTakenSeats(movie.id, time)
      .then(seats => {
        if (cancelled) return
        setTakenSeats(seats)
        setSelected(old => old.filter(s => !seats.includes(s)))
      })
      .catch(err => { if (!cancelled) setError(err.message) })
    return () => { cancelled = true }
  }, [movie, time])

  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />

  if (status === 'loading') return <main className="booking-page"><p className="muted">Loading…</p></main>
  if (status === 'missing') return <main className="booking-page"><h2>Movie not found</h2><Link to="/">Back to movies</Link></main>
  if (status === 'error') return <main className="booking-page"><h2>Something went wrong</h2><p className="notice error">{error}</p><Link to="/">Back to movies</Link></main>

  function toggleSeat(seat) {
    setConfirmed(null)
    setSelected(old => old.includes(seat) ? old.filter(item => item !== seat) : [...old, seat])
  }

  async function confirmBooking(e) {
    e.preventDefault()
    if (!name.trim() || !email.trim() || selected.length === 0) {
      setError('Please enter your name, email and select at least one seat.')
      return
    }
    setBusy(true)
    try {
      const booking = await api.book({ movieId: movie.id, time, seats: selected, name: name.trim(), email: email.trim() })
      setConfirmed(booking)
      setError('')
      setSelected([])
      setTakenSeats(await api.getTakenSeats(movie.id, time))
    } catch (err) {
      setError(err.message)
      if (err.status === 409 && err.data?.taken) {
        setTakenSeats(err.data.taken)
        setSelected(old => old.filter(s => !err.data.taken.includes(s)))
      }
    } finally {
      setBusy(false)
    }
  }

  return <main className="booking-page">
    <Link to="/" className="back-link">← Back to movies</Link>
    <div className="booking-title"><div><p className="eyebrow">YOUR MOVIE NIGHT</p><h1>{movie.title}</h1><p className="muted">{movie.genre} · {movie.duration} min · {movie.language}</p></div><img src={movie.poster} alt={movie.title} /></div>
    <section className="booking-section"><p className="eyebrow">01 — SELECT A SHOWTIME</p><h2>Choose your show</h2>
      <div className="showtime-list">{movie.showtimes.map(t => <button key={t} onClick={() => { setTime(t); setConfirmed(null); setError('') }} className={`showtime ${time === t ? 'active' : ''}`}>{t}</button>)}</div>
    </section>
    <section className="booking-section"><p className="eyebrow">02 — PICK YOUR SEATS</p><h2>Where would you like to sit?</h2>
      <div className="screen-label">SCREEN THIS WAY</div><div className="screen-curve"></div>
      <div className="seat-legend"><span><i></i>Available</span><span><i className="legend-selected"></i>Selected</span><span><i className="legend-booked"></i>Occupied</span></div>
      <div className="seat-layout">{seatRows.map(row => <div className="seat-row" key={row}><span className="row-label">{row}</span>{seatNumbers.filter(s => s.startsWith(row)).map(seat => <button key={seat} disabled={booked.has(seat)} onClick={() => toggleSeat(seat)} className={`seat ${booked.has(seat) ? 'occupied' : selected.includes(seat) ? 'selected' : ''}`}>{seat.slice(1)}</button>)}<span className="row-label">{row}</span></div>)}</div>
    </section>
    <section className="booking-section checkout-section"><p className="eyebrow">03 — CONFIRM YOUR BOOKING</p><h2>Your details</h2>
      <form onSubmit={confirmBooking}><div className="customer-fields"><input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" /><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" /></div>
        <div className="booking-total"><div><span>{selected.length} seat(s) selected</span><strong>₹{total}</strong><small>₹{price} per ticket · No payment is collected</small></div><button className="primary-btn" type="submit" disabled={busy}>{busy ? 'Booking…' : 'Confirm booking ↗'}</button></div>
      </form>
      {error && <p className="notice error">{error}</p>}
      {confirmed && <div className="confirmation"><p className="eyebrow">BOOKING CONFIRMED</p><h3>You're all set, {confirmed.name}!</h3><p>Booking reference: <strong>{confirmed.reference}</strong></p><p>{confirmed.movie} · {confirmed.time} · Seats {confirmed.seats.join(', ')}</p><strong>Total: ₹{confirmed.total}</strong><small>Saved to your account. No payment was collected.</small></div>}
    </section>
  </main>
}