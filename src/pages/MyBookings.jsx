import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import './MyBookings.css'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [posters, setPosters] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyRef, setBusyRef] = useState('')

  useEffect(() => {
    Promise.all([api.myBookings(), api.getMovies()])
      .then(([list, movies]) => {
        setBookings(list)
        setPosters(Object.fromEntries(movies.map(m => [m.id, m.poster])))
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function cancel(reference) {
    if (!window.confirm('Cancel this booking? Your seats will be released.')) return
    setBusyRef(reference)
    setError('')
    try {
      const updated = await api.cancelBooking(reference)
      setBookings(list => list.map(b => (b.reference === reference ? updated : b)))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyRef('')
    }
  }

  const active = bookings.filter(b => b.status === 'confirmed')
  const spent = active.reduce((sum, b) => sum + b.total, 0)

  return <main className="history-page">
    <p className="eyebrow">YOUR TICKETS</p>
    <h1>My bookings</h1>
    {!loading && bookings.length > 0 && <p className="muted">{active.length} active booking{active.length === 1 ? '' : 's'} · ₹{spent} in total</p>}

    {loading && <p className="empty-state">Loading your bookings…</p>}
    {error && <p className="notice error">{error}</p>}
    {!loading && !error && bookings.length === 0 && <div className="empty-state">You have no bookings yet. <Link to="/" className="back-link">Browse movies →</Link></div>}

    <div className="history-list">
      {bookings.map(b => <article className={`history-card ${b.status}`} key={b.reference}>
        {posters[b.movieId]
          ? <img src={posters[b.movieId]} alt={b.movie} onError={e => { e.currentTarget.style.visibility = 'hidden' }} />
          : <div className="history-noposter" />}
        <div className="history-info">
          <div className="history-top"><h3>{b.movie}</h3><span className={`status-badge ${b.status}`}>{b.status}</span></div>
          <p>{b.time} · Seats {b.seats.join(', ')}</p>
          <p>Total ₹{b.total} · Ref <strong>{b.reference}</strong></p>
          <small>Booked on {new Date(b.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small>
        </div>
        {b.status === 'confirmed' && <button className="cancel-btn" disabled={busyRef === b.reference} onClick={() => cancel(b.reference)}>{busyRef === b.reference ? 'Cancelling…' : 'Cancel'}</button>}
      </article>)}
    </div>
  </main>
}