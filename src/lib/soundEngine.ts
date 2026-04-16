// Pure Web Audio API synthesizer — no files, no CDN, works offline
// Each jutsu has a unique soundscape built from oscillators, noise, and filters

let ctx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

// ── Utility ─────────────────────────────────────────────────────────────────

function noise(duration: number, gain: number, filter: number) {
  const ac = getCtx()
  const bufferSize = ac.sampleRate * duration
  const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1

  const source = ac.createBufferSource()
  source.buffer = buffer

  const bpf = ac.createBiquadFilter()
  bpf.type = 'bandpass'
  bpf.frequency.value = filter
  bpf.Q.value = 0.5

  const g = ac.createGain()
  g.gain.setValueAtTime(0, ac.currentTime)
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + 0.05)
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration)

  source.connect(bpf)
  bpf.connect(g)
  g.connect(ac.destination)
  source.start()
  source.stop(ac.currentTime + duration)
}

function osc(freq: number, type: OscillatorType, start: number, end: number, gainVal: number, freqEnd?: number) {
  const ac = getCtx()
  const o = ac.createOscillator()
  const g = ac.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, ac.currentTime + start)
  if (freqEnd) o.frequency.linearRampToValueAtTime(freqEnd, ac.currentTime + end)
  g.gain.setValueAtTime(0, ac.currentTime + start)
  g.gain.linearRampToValueAtTime(gainVal, ac.currentTime + start + 0.02)
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + end)
  o.connect(g)
  g.connect(ac.destination)
  o.start(ac.currentTime + start)
  o.stop(ac.currentTime + end + 0.1)
}

// ── Jutsu Sounds ─────────────────────────────────────────────────────────────

/** Chidori — electrical crackling + high-pitched lightning zap */
export function playChidori() {
  // Crackling noise bursts
  for (let i = 0; i < 8; i++) {
    setTimeout(() => noise(0.08, 0.4, 4000 + Math.random() * 3000), i * 80)
  }
  // Main lightning strike tone
  osc(1800, 'sawtooth', 0.1, 0.6, 0.3, 800)
  osc(3200, 'square', 0.1, 0.4, 0.15, 1600)
  // Tinnitus shimmer
  osc(8000, 'sine', 0.2, 1.5, 0.08, 6000)
  // Low thunder rumble
  noise(1.0, 0.2, 120)
  // Impact snap
  osc(200, 'square', 0.05, 0.2, 0.5, 50)
}

/** Rasengan — deep spinning vortex, builds up then releases */
export function playRasengan() {
  const ac = getCtx()
  // Spinning tone — pitch rises
  osc(80, 'sine', 0, 1.8, 0.4, 220)
  osc(160, 'sine', 0, 1.8, 0.25, 440)
  // Wind whoosh
  noise(1.5, 0.3, 800)
  // Chakra resonance overtones
  for (let i = 0; i < 4; i++) {
    osc(220 * (i + 1), 'sine', 0.3 + i * 0.1, 1.8, 0.1 / (i + 1))
  }
  // Impact burst
  setTimeout(() => {
    noise(0.3, 0.6, 300)
    osc(60, 'sine', 0, 0.5, 0.8, 30)
    osc(440, 'square', 0, 0.3, 0.3, 880)
  }, 1600)
}

/** Fire Jutsu — roaring flame burst */
export function playFire() {
  // Ignition crackle
  noise(0.3, 0.5, 2000)
  // Building roar
  noise(1.5, 0.6, 400)
  noise(1.5, 0.4, 800)
  // Fire harmonic tones
  osc(55, 'sawtooth', 0.1, 1.8, 0.5, 110)
  osc(110, 'sawtooth', 0.1, 1.8, 0.3, 80)
  // Explosion impact
  setTimeout(() => {
    noise(0.5, 0.8, 200)
    osc(40, 'sine', 0, 0.8, 1.0, 20)
    noise(0.4, 0.5, 1500)
  }, 400)
  // Tail crackle
  for (let i = 0; i < 6; i++) {
    setTimeout(() => noise(0.1, 0.3, 1000 + Math.random() * 2000), 600 + i * 150)
  }
}

/** Shadow Clone — pop + echo cloud burst */
export function playShadowClone() {
  // Charge build-up
  osc(200, 'square', 0, 0.4, 0.3, 600)
  osc(300, 'square', 0, 0.4, 0.2, 900)
  // Pop
  noise(0.15, 0.8, 500)
  osc(150, 'sine', 0.3, 0.6, 0.9, 30)
  // Echo clones
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      noise(0.12, 0.35 - i * 0.05, 400 + i * 100)
      osc(300 + i * 50, 'square', 0, 0.2, 0.2 - i * 0.03)
    }, 350 + i * 120)
  }
  // Smoky whoosh
  noise(0.8, 0.25, 300)
}

/** Sign detection click — short tick to confirm each step */
export function playStepConfirm() {
  osc(1200, 'sine', 0, 0.08, 0.3)
  osc(1800, 'sine', 0, 0.05, 0.15)
}

/** Sequence reset — descending tone */
export function playReset() {
  osc(600, 'sine', 0, 0.2, 0.2, 200)
}

export type JutsuSoundFn = () => void

export const JUTSU_SOUNDS: Record<string, JutsuSoundFn> = {
  chidori: playChidori,
  rasengan: playRasengan,
  fire: playFire,
  shadow: playShadowClone,
}
