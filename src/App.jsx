import { Routes, Route, Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import Movies from './pages/Movies'
import Booking from './pages/Booking'
import Login from './pages/Login'
import MyBookings from './pages/MyBookings'
import { useAuth } from './auth/AuthContext'
import './App.css'

function RequireAuth() {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  return <Outlet />
}

export default function App() {
  const { user, logout } = useAuth()
  return <div className="app-shell">
    <header className="navbar">
      <Link className="logo" to="/">CINE<span>BOOK</span></Link>
      {user && <>
        <nav>
          <Link to="/">Movies</Link>
          <Link to="/my-bookings">My bookings</Link>
          <a href="#about">About</a>
          <button className="nav-logout" onClick={logout}>Log out ({user.name.split(' ')[0]})</button>
        </nav>
        <a className="nav-cta" href="#movies">Book now</a>
      </>}
    </header>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireAuth />}>
        <Route path="/" element={<Movies />} />
        <Route path="/booking/:movieId" element={<Booking />} />
        <Route path="/my-bookings" element={<MyBookings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <footer id="about"><span className="logo">CINE<span>BOOK</span></span><span>Your cinema, your seat. © 2026</span></footer>
  </div>
}