import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import './Login.css'

export default function Login() {
  const { user, login, register, getLockRemaining } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(() => getLockRemaining())
  const isSignup = mode === 'signup'
  const locked = !isSignup && wait > 0

  useEffect(() => {
    if (wait <= 0) return
    const timer = setInterval(() => setWait(getLockRemaining()), 1000)
    return () => clearInterval(timer)
  }, [wait > 0])

  if (user) return <Navigate to={location.state?.from || '/'} replace />

  const update = field => e => setForm(old => ({ ...old, [field]: e.target.value }))

  function switchMode(next) {
    setMode(next)
    setError('')
  }

  async function submit(e) {
    e.preventDefault()
    if (locked) return
    if (isSignup && !form.name.trim()) return setError('Please enter your name.')
    if (!form.email.trim()) return setError('Please enter your email address.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    setBusy(true)
    try {
      if (isSignup) await register(form)
      else await login(form)
    } catch (err) {
      setError(err.message)
      setWait(getLockRemaining())
      setBusy(false)
    }
  } 

  return <main className="auth-page">
    <section className="auth-aside">
      <p className="eyebrow">MEMBERS' ENTRANCE</p>
      <h1>{isSignup ? <>Take your<br /><em>seat.</em></> : <>Welcome<br /><em>back.</em></>}</h1>
      <p className="hero-copy">
        {isSignup
          ? 'Create an account and your name and email are filled in for every booking.'
          : 'Log in and your name and email are filled in for every booking.'}
      </p>
    </section>

    <section className="auth-card" aria-labelledby="auth-title">
      <div className="auth-stub"><span>ADMIT ONE</span><span>{isSignup ? 'NEW MEMBER' : 'MEMBER'}</span></div>
      <form onSubmit={submit} noValidate>
        <h2 id="auth-title">{isSignup ? 'Create your account' : 'Log in to CineBook'}</h2>

        {isSignup && <label>Full name
          <input value={form.name} onChange={update('name')} autoComplete="name" placeholder="Your name" />
        </label>}

        <label>Email address
          <input type="email" value={form.email} onChange={update('email')} autoComplete="email" placeholder="you@example.com" />
        </label>

        <label>Password
          <span className="password-field">
            <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={update('password')}
              autoComplete={isSignup ? 'new-password' : 'current-password'} placeholder="At least 6 characters" />
            <button type="button" className="toggle-password" onClick={() => setShowPassword(s => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
          </span>
        </label>

        {locked
          ? <p className="notice error" role="alert">Too many failed attempts. Try again in {wait}s.</p>
          : error && <p className="notice error" role="alert">{error}</p>}

        <button className="primary-btn auth-submit" type="submit" disabled={busy || locked}>
          {locked ? `Try again in ${wait}s` : busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'} <span>↗</span>
        </button>

        <p className="auth-switch">
          {isSignup ? 'Already have an account?' : 'New to CineBook?'}{' '}
          <button type="button" onClick={() => switchMode(isSignup ? 'login' : 'signup')}>
            {isSignup ? 'Log in' : 'Create an account'}
          </button>
        </p>
        <small className="auth-demo">Frontend demo: accounts are saved only in this browser.</small>
      </form>
    </section>
  </main>
}