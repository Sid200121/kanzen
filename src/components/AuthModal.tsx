import { useState } from 'react'
import { supabase } from '../lib/supabase'

interface Props {
  onClose: () => void
}

type Stage = 'input' | 'sent'

export default function AuthModal({ onClose }: Props) {
  const [email, setEmail]     = useState('')
  const [stage, setStage]     = useState<Stage>('input')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handleSend = async () => {
    if (!email.includes('@')) { setError('Enter a valid email.'); return }
    setLoading(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin }
    })
    setLoading(false)
    if (err) { setError(err.message); return }
    setStage('sent')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-border rounded-2xl p-8 w-full max-w-sm mx-4 relative"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/30 hover:text-white/80 text-xl leading-none"
        >✕</button>

        <div className="text-center mb-8">
          <div className="font-display text-4xl tracking-widest text-white mb-1">KANZEN</div>
          <div className="font-jp text-xs text-white/30 tracking-[0.4em]">完全</div>
        </div>

        {stage === 'input' ? (
          <>
            <p className="text-white/50 text-sm text-center mb-6 leading-relaxed">
              Enter your email. We'll send a magic link — no password needed.
            </p>

            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-white text-sm font-mono placeholder-white/20 focus:outline-none focus:border-white/30 mb-3"
              autoFocus
            />

            {error && (
              <p className="text-red-400/70 text-xs font-mono mb-3">{error}</p>
            )}

            <button
              onClick={handleSend}
              disabled={loading}
              className="w-full bg-white/10 hover:bg-white/15 border border-white/10 text-white font-semibold rounded-xl py-3 px-4 transition-all duration-150 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : 'Send Magic Link →'}
            </button>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="text-4xl mb-4">📬</div>
            <div className="text-white font-semibold mb-2">Check your inbox</div>
            <p className="text-white/40 text-sm leading-relaxed mb-6">
              We sent a login link to<br />
              <span className="text-white/70 font-mono">{email}</span>
            </p>
            <p className="text-white/20 text-xs">
              Click the link in the email to sign in. You can close this.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
