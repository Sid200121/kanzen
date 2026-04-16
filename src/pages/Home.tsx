import { useState, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'
import CameraFeed from '../components/Camera'
import JutsuEffect from '../components/JutsuEffect'
import JutsuCard from '../components/JutsuCard'
import HandSignDiagram from '../components/HandSignDiagram'
import { useSequenceTracker } from '../components/SequenceTracker'
import { JUTSU_LIST, JUTSU_MAP } from '../lib/jutsuConfig'
import type { JutsuId } from '../lib/jutsuConfig'
import type { Landmark } from '../lib/gestures'

interface Props {
  user: User | null
  onShowAuth: () => void
}

const GESTURE_LABELS: Record<string, string> = {
  open_palm: 'Open Palm',
  fist: 'Fist',
  index_only: 'Index Up',
  two_fingers: 'Two Fingers',
  three_fingers: 'Three Fingers',
  thumb_index_pinch: 'Pinch',
  cross_seal: 'Cross Seal ✕',
  tiger_diamond: 'Tiger',
  snake: 'Snake',
  ox: 'Ox',
  ram: 'Ram',
  monkey: 'Monkey',
  boar: 'Boar',
  horse: 'Horse',
  half_curl: 'Half Curl',
  unknown: '—',
}

export default function Home({ user, onShowAuth }: Props) {
  const [activeJutsuId, setActiveJutsuId]   = useState<JutsuId>('chidori')
  const [currentStep, setCurrentStep]       = useState(0)
  const [activated, setActivated]           = useState(false)
  const [landmarks, setLandmarks]           = useState<Landmark[] | null>(null)
  const [currentGesture, setCurrentGesture] = useState('—')
  const [hasHand, setHasHand]               = useState(false)
  const [flashClass, setFlashClass]         = useState('')
  const [showGuide, setShowGuide]           = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)
  const [dims, setDims] = useState({ w: 0, h: 0 })

  const jutsu = JUTSU_MAP[activeJutsuId]

  // Measure canvas container size for the effect canvas
  const measureContainer = useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect
      setDims({ w: Math.round(width), h: Math.round(height) })
    })
    ro.observe(el)
  }, [])

  const handleStepComplete = useCallback((step: number) => {
    setCurrentStep(step)
  }, [])

  const handleActivated = useCallback(() => {
    setActivated(true)
    setFlashClass('jutsu-flash')
    setTimeout(() => setFlashClass(''), 500)
  }, [])

  const handleReset = useCallback(() => {
    setActivated(false)
    setCurrentStep(0)
  }, [])

  const { processLandmarks, resetSequence, getState } = useSequenceTracker({
    jutsu,
    onStepComplete: handleStepComplete,
    onActivated: handleActivated,
    onReset: handleReset,
  })

  const handleLandmarks = useCallback((lm: Landmark[]) => {
    setHasHand(true)
    setLandmarks(lm)
    processLandmarks(lm)
    const state = getState()
    setCurrentGesture(GESTURE_LABELS[state.lastGesture] ?? '—')
    setCurrentStep(state.currentStep)
    setActivated(state.activated)
  }, [processLandmarks, getState])

  const handleNoHand = useCallback(() => {
    setHasHand(false)
    setLandmarks(null)
    setCurrentGesture('—')
  }, [])

  const handleSelectJutsu = (id: JutsuId) => {
    setActiveJutsuId(id)
    resetSequence()
    setCurrentStep(0)
    setActivated(false)
  }

  const totalSteps   = jutsu.steps.length
  const progress     = totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0

  return (
    <div className="flex h-[calc(100vh-57px)] overflow-hidden">

      {/* ── LEFT PANEL ───────────────────────────────────────────── */}
      <aside className="w-64 flex-shrink-0 border-r border-border bg-surface flex flex-col overflow-y-auto">
        <div className="p-4 border-b border-border">
          <div className="font-mono text-[10px] text-white/30 tracking-[0.25em] uppercase mb-3">
            Select Jutsu
          </div>
          <div className="flex flex-col gap-2">
            {JUTSU_LIST.map(j => (
              <JutsuCard
                key={j.id}
                jutsu={j}
                isActive={j.id === activeJutsuId}
                onSelect={handleSelectJutsu}
              />
            ))}
          </div>
        </div>

        {/* Guide */}
        <div className="p-4 flex-1">
          <button
            onClick={() => setShowGuide(v => !v)}
            className="flex items-center justify-between w-full mb-3"
          >
            <div className="font-mono text-[10px] text-white/30 tracking-[0.25em] uppercase">
              Sign Sequence
            </div>
            <span className="text-white/20 text-xs">{showGuide ? '▲' : '▼'}</span>
          </button>

          {showGuide && (
            <div className="flex flex-col gap-1.5">
              {jutsu.steps.map((step, i) => {
                const done    = i < currentStep
                const current = i === currentStep && hasHand && !activated
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 transition-all duration-200 ${
                      done    ? 'bg-white/5'  :
                      current ? 'ring-1'      :
                      'opacity-40'
                    }`}
                    style={current ? { ringColor: jutsu.color, background: jutsu.color + '10' } : {}}
                  >
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono flex-shrink-0 transition-all"
                      style={{
                        background: done ? jutsu.color : current ? jutsu.color + '33' : 'transparent',
                        border: `1px solid ${done || current ? jutsu.color : '#1c1c2e'}`,
                        color: done ? '#000' : jutsu.color,
                      }}
                    >
                      {done ? '✓' : i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-white/80">{step.label}</div>
                      <div className="font-jp text-[10px] text-white/30">{step.labelJp}</div>
                    </div>
                    {current && (
                      <div
                        className="text-[9px] font-mono px-1.5 py-0.5 rounded flex-shrink-0"
                        style={{ background: jutsu.color + '25', color: jutsu.color }}
                      >
                        NOW
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* Character info */}
          <div className="mt-4 pt-4 border-t border-border">
            <div className="font-mono text-[10px] text-white/20 tracking-[0.2em] uppercase mb-1">Character</div>
            <div className="text-sm text-white/60">{jutsu.character}</div>
            <div className="text-[11px] text-white/30 mt-1 leading-relaxed">{jutsu.description}</div>
          </div>
        </div>
      </aside>

      {/* ── MAIN CAMERA AREA ─────────────────────────────────────── */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Camera + effects */}
        <div
          ref={measureContainer}
          className={`relative flex-1 overflow-hidden ${flashClass}`}
        >
          <CameraFeed
            onLandmarks={handleLandmarks}
            onNoHand={handleNoHand}
            jutsuColor={jutsu.color}
            isActivated={activated}
          />

          {/* AR jutsu effect layer */}
          {dims.w > 0 && (
            <JutsuEffect
              jutsuId={activeJutsuId}
              activated={activated}
              landmarks={landmarks}
              canvasWidth={dims.w}
              canvasHeight={dims.h}
            />
          )}

          {/* Activated overlay */}
          {activated && (
            <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center">
              <div className="text-center">
                <div
                  className="font-display text-7xl tracking-widest mb-2 animate-pulse-fast"
                  style={{ color: jutsu.color, textShadow: `0 0 40px ${jutsu.color}, 0 0 80px ${jutsu.color}88` }}
                >
                  {jutsu.nameJp}
                </div>
                <div className="font-jp text-xl text-white/80 tracking-widest">
                  {jutsu.name}
                </div>
                <div
                  className="font-mono text-sm mt-2 tracking-[0.4em] uppercase"
                  style={{ color: jutsu.color }}
                >
                  ── 発動 ──
                </div>
              </div>
            </div>
          )}

          {/* No-hand prompt */}
          {!hasHand && !activated && (
            <div className="absolute bottom-16 left-0 right-0 flex justify-center pointer-events-none z-20">
              <div className="bg-black/60 backdrop-blur-sm border border-white/10 rounded-full px-5 py-2 text-white/40 text-sm font-mono tracking-wider animate-pulse">
                ✋ Show your hand to the camera
              </div>
            </div>
          )}

          {/* Vignette */}
          <div
            className="absolute inset-0 pointer-events-none z-[2]"
            style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(7,7,15,0.7) 100%)' }}
          />
        </div>

        {/* ── BOTTOM HUD ─────────────────────────────────────────── */}
        <div className="flex-shrink-0 h-14 border-t border-border bg-surface/80 backdrop-blur-sm flex items-center px-5 gap-6">

          {/* Gesture detector */}
          <div className="flex items-center gap-2">
            <div className="font-mono text-[10px] text-white/25 tracking-[0.2em] uppercase">Gesture</div>
            <div
              className="font-mono text-sm font-medium transition-all duration-150"
              style={{ color: hasHand ? jutsu.color : '#44445a' }}
            >
              {currentGesture}
            </div>
          </div>

          {/* Divider */}
          <div className="w-px h-6 bg-border" />

          {/* Sequence progress */}
          <div className="flex items-center gap-3 flex-1">
            <div className="font-mono text-[10px] text-white/25 tracking-[0.2em] uppercase whitespace-nowrap">
              Sequence
            </div>
            <div className="flex-1 h-1 bg-border rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progress}%`,
                  background: jutsu.color,
                  boxShadow: `0 0 8px ${jutsu.color}`,
                }}
              />
            </div>
            <div className="font-mono text-xs text-white/30 whitespace-nowrap">
              {currentStep} / {totalSteps}
            </div>
          </div>

          {/* Divider */}
          <div className="w-px h-6 bg-border" />

          {/* Status */}
          <div className="flex items-center gap-2">
            <div
              className="w-2 h-2 rounded-full transition-all"
              style={{
                background: activated ? jutsu.color : hasHand ? '#22c55e' : '#44445a',
                boxShadow: activated ? `0 0 8px ${jutsu.color}` : hasHand ? '0 0 6px #22c55e' : 'none',
              }}
            />
            <div className="font-mono text-[11px] text-white/40">
              {activated ? 'JUTSU ACTIVE' : hasHand ? 'TRACKING' : 'WAITING'}
            </div>
          </div>

          {/* Reset button */}
          <button
            onClick={() => { resetSequence(); setActivated(false); setCurrentStep(0) }}
            className="font-mono text-[11px] text-white/25 hover:text-white/60 transition-colors border border-border hover:border-white/20 rounded-lg px-3 py-1.5"
          >
            RESET
          </button>
        </div>
      </main>

      {/* ── RIGHT PANEL ──────────────────────────────────────────── */}
      <aside className="w-52 flex-shrink-0 border-l border-border bg-surface flex flex-col">
        {/* User */}
        <div className="p-4 border-b border-border">
          {user ? (
            <Link to="/profile" className="flex items-center gap-2.5 group">
              <img
                src={user.user_metadata?.avatar_url ?? ''}
                alt=""
                className="w-8 h-8 rounded-full object-cover border border-border"
              />
              <div className="overflow-hidden">
                <div className="text-xs font-medium text-white/70 truncate group-hover:text-white transition-colors">
                  {user.user_metadata?.full_name ?? 'Ninja'}
                </div>
                <div className="font-mono text-[10px] text-white/25">View profile →</div>
              </div>
            </Link>
          ) : (
            <button
              onClick={onShowAuth}
              className="w-full text-left"
            >
              <div className="text-xs text-white/40 hover:text-white/70 transition-colors">Sign in to save progress</div>
              <div className="font-mono text-[10px] mt-0.5" style={{ color: jutsu.color }}>→ Google Login</div>
            </button>
          )}
        </div>

        {/* Active jutsu info */}
        <div className="p-4 border-b border-border">
          <div className="font-mono text-[10px] text-white/25 tracking-[0.2em] uppercase mb-3">Active Jutsu</div>
          <div className="font-display text-3xl tracking-wider leading-none" style={{ color: jutsu.color }}>
            {jutsu.name}
          </div>
          <div className="font-jp text-xs text-white/30 mt-1 tracking-[0.3em]">{jutsu.nameJp}</div>
          <div className="text-[11px] text-white/25 font-mono mt-2">{jutsu.subtitle}</div>
        </div>

        {/* Current step — animated hand diagram */}
        <div className="p-4 flex-1 flex flex-col">
          <div className="font-mono text-[10px] text-white/25 tracking-[0.2em] uppercase mb-3">
            Do This Sign
          </div>

          {activated ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-4">
              <div
                className="font-display text-5xl tracking-widest animate-pulse"
                style={{ color: jutsu.color, textShadow: `0 0 20px ${jutsu.color}` }}
              >
                発動
              </div>
              <div className="font-jp text-sm text-white/50">Jutsu activated!</div>
              <div className="font-mono text-[10px] text-white/25 mt-1">
                Auto-resets in 5s...
              </div>
            </div>
          ) : currentStep < totalSteps ? (
            <div className="flex-1 flex flex-col items-center justify-center">
              {/* Step counter pills */}
              <div className="flex gap-1.5 mb-5">
                {jutsu.steps.map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full transition-all duration-300"
                    style={{
                      background: i < currentStep
                        ? jutsu.color
                        : i === currentStep
                        ? jutsu.color
                        : '#1c1c2e',
                      opacity: i === currentStep ? 1 : i < currentStep ? 0.5 : 0.3,
                      transform: i === currentStep ? 'scale(1.4)' : 'scale(1)',
                      boxShadow: i === currentStep ? `0 0 6px ${jutsu.color}` : 'none',
                    }}
                  />
                ))}
              </div>

              {/* Animated hand SVG */}
              <HandSignDiagram
                gesture={jutsu.steps[currentStep]?.gesture}
                color={jutsu.color}
                size={148}
                animate={true}
              />

              {/* Step label */}
              <div className="mt-4 text-center">
                <div className="font-mono text-[10px] text-white/25 uppercase tracking-widest">
                  Step {currentStep + 1} of {totalSteps}
                </div>
              </div>
            </div>
          ) : null}

          {/* All steps mini-strip */}
          {!activated && (
            <div className="mt-auto pt-3 border-t border-border">
              <div className="font-mono text-[10px] text-white/20 tracking-[0.2em] uppercase mb-2">
                Full Sequence
              </div>
              <div className="flex flex-wrap gap-1.5">
                {jutsu.steps.map((step, i) => (
                  <div
                    key={i}
                    className="px-2 py-1 rounded-md text-[10px] font-mono transition-all duration-200 border"
                    style={{
                      borderColor: i < currentStep
                        ? jutsu.color + '60'
                        : i === currentStep
                        ? jutsu.color
                        : '#1c1c2e',
                      color: i <= currentStep ? jutsu.color : '#44445a',
                      background: i === currentStep ? jutsu.color + '15' : 'transparent',
                    }}
                  >
                    {i < currentStep ? '✓ ' : ''}{step.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="p-4 border-t border-border">
          <div className="font-mono text-[10px] text-white/20 tracking-[0.2em] uppercase mb-2">Tips</div>
          <ul className="text-[11px] text-white/30 space-y-1.5 leading-relaxed">
            <li>• Hold each sign until it clicks</li>
            <li>• Good lighting helps tracking</li>
            <li>• Keep hand 30–60 cm away</li>
          </ul>
        </div>
      </aside>
    </div>
  )
}
