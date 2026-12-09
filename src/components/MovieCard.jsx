import { Link } from 'react-router-dom'

export default function MovieCard({ movie }) {
  return <article className="movie-card">
    <div className="poster-wrap">
      <img src={movie.poster} alt={movie.title} onError={e => { e.currentTarget.src = 'https://placehold.co/400x600/24231f/e8b36c?text=CineBook' }} />
      <span className="poster-rating">★ {movie.rating}</span>
    </div>
    <div className="movie-info">
      <p className="movie-genre">{movie.genre} · {movie.duration} min</p>
      <h3>{movie.title}</h3>
      <p className="movie-language">{movie.language}</p>
      <Link className="primary-btn full-btn" to={`/booking/${movie.id}`}>Book tickets <span>↗</span></Link>
    </div>
  </article>
}