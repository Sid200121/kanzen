import { Link } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { JUTSU_LIST } from '../lib/jutsuConfig'

interface Props { user: User }

export default function Profile({ user }: Props) {
  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <div className="flex h-[calc(100vh-57px)] items-center justify-center p-8">
      <div className="w-full max-w-lg">
        {/* Back */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-white/30 hover:text-white/60 transition-colors mb-8"
        >
          ← Back to Dojo
        </Link>

        {/* Profile card */}
        <div className="bg-surface border border-border rounded-2xl p-8 mb-4">
          <div className="flex items-center gap-5 mb-8">
            <div className="w-16 h-16 rounded-full border-2 border-border bg-white/5 flex items-center justify-center flex-shrink-0">
              <span className="font-display text-2xl text-white/40">
                {(user.email?.[0] ?? 'N').toUpperCase()}
              </span>
            </div>
            <div>
              <div className="text-xl font-semibold text-white">
                {user.email?.split('@')[0] ?? 'Ninja'}
              </div>
              <div className="text-sm text-white/40 mt-0.5">{user.email}</div>
              <div className="font-jp text-xs text-white/25 mt-1 tracking-[0.3em]">忍者</div>
            </div>
          </div>

          {/* Jutsu roster */}
          <div className="mb-8">
            <div className="font-mono text-[10px] text-white/25 tracking-[0.25em] uppercase mb-4">Jutsu Roster</div>
            <div className="grid grid-cols-2 gap-3">
              {JUTSU_LIST.map(j => (
                <div
                  key={j.id}
                  className="rounded-xl border p-4"
                  style={{ borderColor: j.color + '33', background: j.color + '08' }}
                >
                  <div className="font-display text-xl tracking-wider leading-none mb-1" style={{ color: j.color }}>
                    {j.name}
                  </div>
                  <div className="font-jp text-xs text-white/30 tracking-[0.2em]">{j.nameJp}</div>
                  <div className="font-mono text-[10px] text-white/20 mt-2">{j.steps.length} signs</div>
                </div>
              ))}
            </div>
          </div>

          {/* Account info */}
          <div className="border-t border-border pt-6">
            <div className="font-mono text-[10px] text-white/25 tracking-[0.25em] uppercase mb-3">Account</div>
            <div className="space-y-2 text-sm text-white/40">
              <div className="flex justify-between">
                <span>Provider</span>
                <span className="text-white/60">Google</span>
              </div>
              <div className="flex justify-between">
                <span>Member since</span>
                <span className="text-white/60">
                  {new Date(user.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full font-mono text-xs text-white/25 hover:text-red-400/70 transition-colors border border-border hover:border-red-900/50 rounded-xl py-3"
        >
          Sign Out
        </button>
      </div>
    </div>
  )
}
