import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import Home from './pages/Home'
import Profile from './pages/Profile'
import AuthModal from './components/AuthModal'

export default function App() {
  const [user, setUser]           = useState<User | null>(null)
  const [showAuth, setShowAuth]   = useState(false)
  const [authReady, setAuthReady] = useState(false)
  const location = useLocation()

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setAuthReady(true)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (!authReady) {
    return (
      <div className="h-screen flex items-center justify-center bg-bg">
        <div className="text-center">
          <div className="font-display text-5xl tracking-widest text-white/10 animate-pulse mb-3">KANZEN</div>
          <div className="font-jp text-xs text-white/20 tracking-[0.5em]">完全</div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-bg overflow-hidden">
      {/* ── HEADER ─────────────────────────────────────────────── */}
      <header className="flex-shrink-0 h-[57px] border-b border-border bg-surface/90 backdrop-blur-md flex items-center justify-between px-5 z-50">
        <Link to="/" className="flex items-baseline gap-3">
          <span className="font-display text-2xl tracking-[0.2em] text-white">KANZEN</span>
          <span className="font-jp text-[11px] text-white/20 tracking-[0.4em]">完全</span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            to="/"
            className={`font-mono text-xs px-3 py-1.5 rounded-lg transition-all ${
              location.pathname === '/'
                ? 'text-white/80 bg-white/5'
                : 'text-white/30 hover:text-white/60'
            }`}
          >
            DOJO
          </Link>

          {user ? (
            <Link
              to="/profile"
              className={`flex items-center gap-2 font-mono text-xs px-3 py-1.5 rounded-lg transition-all ${
                location.pathname === '/profile'
                  ? 'text-white/80 bg-white/5'
                  : 'text-white/30 hover:text-white/60'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-white/10 flex items-center justify-center text-[9px] text-white/60">
                {(user.email?.[0] ?? 'N').toUpperCase()}
              </div>
              PROFILE
            </Link>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              className="font-mono text-xs px-3 py-1.5 rounded-lg text-white/30 hover:text-white/60 transition-all border border-border hover:border-white/20"
            >
              SIGN IN
            </button>
          )}
        </nav>
      </header>

      {/* ── ROUTES ─────────────────────────────────────────────── */}
      <Routes>
        <Route
          path="/"
          element={<Home user={user} onShowAuth={() => setShowAuth(true)} />}
        />
        <Route
          path="/profile"
          element={user ? <Profile user={user} /> : <Home user={null} onShowAuth={() => setShowAuth(true)} />}
        />
      </Routes>

      {/* ── AUTH MODAL ─────────────────────────────────────────── */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  )
}
