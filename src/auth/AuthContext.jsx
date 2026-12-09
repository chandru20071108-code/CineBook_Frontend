import { createContext, useContext, useState } from 'react'
import { api } from '../api'

const SESSION_KEY = 'cinebookSession'
const TOKEN_KEY = 'cinebookToken'
const LIMIT_KEY = 'cinebookLoginLimit'

const AuthContext = createContext(null)

function readJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

function getLockRemaining() {
  const { lockedUntil } = readJSON(LIMIT_KEY, { lockedUntil: 0 })
  return Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (localStorage.getItem(TOKEN_KEY) ? readJSON(SESSION_KEY, null) : null))

  function startSession(account, token) {
    const session = { name: account.name, email: account.email }
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    setUser(session)
  }

  async function register({ name, email, password }) {
    const { token, user: account } = await api.register({ name: name.trim(), email: email.trim(), password })
    startSession(account, token)
  }

  async function login({ email, password }) {
    const wait = getLockRemaining()
    if (wait > 0) throw new Error(`Too many failed attempts. Try again in ${wait}s.`)
    try {
      const { token, user: account } = await api.login({ email: email.trim(), password })
      localStorage.removeItem(LIMIT_KEY)
      startSession(account, token)
    } catch (err) {
      if (err.status === 429 && err.data?.retryAfter) {
        localStorage.setItem(LIMIT_KEY, JSON.stringify({ lockedUntil: Date.now() + err.data.retryAfter * 1000 }))
      } else if (err.status === 401 && typeof err.data?.attemptsLeft === 'number') {
        const left = err.data.attemptsLeft
        throw new Error(`Incorrect email or password. ${left} attempt${left === 1 ? '' : 's'} left.`)
      }
      throw err
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, register, login, logout, getLockRemaining }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}