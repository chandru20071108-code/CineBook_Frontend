import { useEffect, useMemo, useState } from 'react'
import MovieCard from '../components/MovieCard'
import { api } from '../api'
import './Pages.css'

export default function Movies() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('All')

  useEffect(() => {
    api.getMovies()
      .then(setMovies)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const genres = ['All', ...new Set(movies.map(movie => movie.genre))]
  const filtered = useMemo(() => movies.filter(movie =>
    movie.title.toLowerCase().includes(search.toLowerCase()) &&
    (genre === 'All' || movie.genre === genre)
  ), [movies, search, genre])

  return <main>
    <section className="hero">
      <div className="hero-content">
        <p className="eyebrow">THE BIG SCREEN EXPERIENCE</p>
        <h1>Stories worth<br /><em>watching.</em></h1>
        <p className="hero-copy">Discover your next favourite movie. Choose your seats and make your next cinema plan.</p>
        <a className="primary-btn hero-btn" href="#movies">Explore movies <span>↓</span></a>
        <div className="hero-stats"><div><strong>{String(movies.length).padStart(2, '0')}</strong><span>Movies</span></div><div><strong>4K</strong><span>Big-screen vibes</span></div><div><strong>100%</strong><span>Your choice</span></div></div>
      </div>
      <div className="hero-art"><div className="glow"></div><div className="ticket-art"><span>ADMIT ONE</span><strong>CINE<br/>BOOK</strong><small>YOUR MOVIE NIGHT</small></div><div className="art-caption">LIGHTS. CAMERA. YOU.</div></div>
    </section>
    <section className="section" id="movies">
      <div className="section-heading"><div><p className="eyebrow">NOW SHOWING</p><h2>Find your movie</h2></div><span className="result-count">{filtered.length} movies</span></div>
      <div className="filters"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search movies..." aria-label="Search movies" />
        <select value={genre} onChange={e => setGenre(e.target.value)} aria-label="Filter by genre">{genres.map(g => <option key={g}>{g}</option>)}</select>
      </div>
      {loading && <p className="empty-state">Loading movies…</p>}
      {error && <p className="notice error">{error}</p>}
      <div className="movie-grid">{filtered.map(movie => <MovieCard key={movie.id} movie={movie} />)}</div>
      {!loading && !error && filtered.length === 0 && <p className="empty-state">No movies found. Try another search.</p>}
    </section>
  </main>
}