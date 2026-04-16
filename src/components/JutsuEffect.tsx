import { useEffect, useRef } from 'react'
import type { JutsuId } from '../lib/jutsuConfig'
import type { Landmark } from '../lib/gestures'

interface Props {
  jutsuId: JutsuId
  activated: boolean
  landmarks: Landmark[] | null
  canvasWidth: number
  canvasHeight: number
}

// ── Particle system ──────────────────────────────────────────────────────────
interface Particle {
  x: number; y: number
  vx: number; vy: number
  life: number; maxLife: number
  size: number; color: string
}

const particles: Particle[] = []

function spawnParticles(x: number, y: number, color: string, colorAlt: string, count: number, speed: number) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2
    const s = (Math.random() * 0.5 + 0.5) * speed
    particles.push({
      x, y,
      vx: Math.cos(angle) * s,
      vy: Math.sin(angle) * s,
      life: 1,
      maxLife: 0.6 + Math.random() * 0.8,
      size: 2 + Math.random() * 5,
      color: Math.random() > 0.5 ? color : colorAlt
    })
  }
  // Cap particles
  if (particles.length > 300) particles.splice(0, particles.length - 300)
}

function updateParticles(dt: number) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.x += p.vx
    p.y += p.vy
    p.vy += 0.08 // gravity
    p.life -= dt / p.maxLife
    if (p.life <= 0) particles.splice(i, 1)
  }
}

function drawParticles(ctx: CanvasRenderingContext2D) {
  particles.forEach(p => {
    ctx.save()
    ctx.globalAlpha = Math.max(0, p.life) * 0.85
    ctx.fillStyle = p.color
    ctx.shadowBlur = 8
    ctx.shadowColor = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  })
}

// ── Jutsu-specific renderers ─────────────────────────────────────────────────

function drawChidori(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) {
  // Electric arcs
  ctx.save()
  const numArcs = 6
  for (let i = 0; i < numArcs; i++) {
    const angle = (i / numArcs) * Math.PI * 2 + t * 4
    const r = 40 + Math.sin(t * 8 + i) * 15
    ctx.strokeStyle = i % 2 === 0 ? '#00cfff' : '#ffffff'
    ctx.lineWidth = 1.5
    ctx.globalAlpha = 0.7 + Math.sin(t * 12 + i) * 0.3
    ctx.shadowBlur = 12
    ctx.shadowColor = '#00cfff'
    ctx.beginPath()
    let lx = cx, ly = cy
    for (let j = 0; j < 8; j++) {
      const nx = cx + Math.cos(angle) * (r * j / 7) + (Math.random() - 0.5) * 12
      const ny = cy + Math.sin(angle) * (r * j / 7) + (Math.random() - 0.5) * 12
      if (j === 0) ctx.moveTo(nx, ny); else ctx.lineTo(nx, ny)
      lx = nx; ly = ny
    }
    ctx.stroke()
  }

  // Core glow
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 35)
  grad.addColorStop(0, 'rgba(200,240,255,0.9)')
  grad.addColorStop(0.3, 'rgba(0,207,255,0.6)')
  grad.addColorStop(1, 'rgba(0,207,255,0)')
  ctx.globalAlpha = 0.8 + Math.sin(t * 15) * 0.2
  ctx.fillStyle = grad
  ctx.shadowBlur = 20
  ctx.shadowColor = '#00cfff'
  ctx.beginPath()
  ctx.arc(cx, cy, 35, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  spawnParticles(cx, cy, '#00cfff', '#ffffff', 2, 3)
}

function drawRasengan(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) {
  ctx.save()
  const radius = 45

  // Outer spin rings
  for (let ring = 0; ring < 3; ring++) {
    const r = radius - ring * 10
    const offset = (t * (3 + ring) * (ring % 2 === 0 ? 1 : -1))
    ctx.strokeStyle = ring === 0 ? '#ff6b00' : ring === 1 ? '#ffaa55' : '#fff8ee'
    ctx.lineWidth = 3 - ring
    ctx.globalAlpha = 0.6 + Math.sin(t * 10 + ring) * 0.2
    ctx.shadowBlur = 10
    ctx.shadowColor = '#ff6b00'
    ctx.beginPath()
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2 + offset
      const wobble = 1 + Math.sin(a * 6 + t * 8) * 0.08
      const x = cx + Math.cos(a) * r * wobble
      const y = cy + Math.sin(a) * r * wobble
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.stroke()
  }

  // Core
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
  grad.addColorStop(0, 'rgba(255,255,200,0.95)')
  grad.addColorStop(0.4, 'rgba(255,107,0,0.7)')
  grad.addColorStop(1, 'rgba(255,107,0,0)')
  ctx.globalAlpha = 0.85
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  spawnParticles(cx, cy, '#ff6b00', '#ffaa55', 2, 2.5)
}

function drawFire(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) {
  ctx.save()

  // Flame layers
  const layers = [
    { color: '#ff2d00', size: 55, speed: 1 },
    { color: '#ff6b00', size: 42, speed: 1.3 },
    { color: '#ffaa00', size: 28, speed: 1.6 },
    { color: '#fff0a0', size: 14, speed: 2 },
  ]

  layers.forEach(({ color, size, speed }) => {
    ctx.fillStyle = color
    ctx.shadowBlur = 15
    ctx.shadowColor = color
    ctx.globalAlpha = 0.6
    ctx.beginPath()
    const numPoints = 8
    for (let i = 0; i <= numPoints; i++) {
      const a = (i / numPoints) * Math.PI * 2
      const wobble = 1 + Math.sin(a * 3 + t * speed * 5) * 0.25
      const x = cx + Math.cos(a) * size * wobble
      const y = cy + Math.sin(a) * size * wobble - Math.sin(t * speed * 3) * size * 0.3
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fill()
  })

  ctx.restore()
  spawnParticles(cx, cy - 20, '#ff2d00', '#ff6b00', 3, 4)
}

function drawShadowClone(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) {
  ctx.save()

  // Purple smoke rings
  for (let i = 0; i < 4; i++) {
    const r = 30 + i * 15 + Math.sin(t * 3 + i) * 8
    const alpha = Math.max(0, 0.5 - i * 0.1 - (t % 1) * 0.1)
    ctx.strokeStyle = '#9b59ff'
    ctx.lineWidth = 3 - i * 0.5
    ctx.globalAlpha = alpha
    ctx.shadowBlur = 12
    ctx.shadowColor = '#9b59ff'
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()
  }

  // Cross seal glow
  ctx.strokeStyle = '#c89bff'
  ctx.lineWidth = 4
  ctx.globalAlpha = 0.8 + Math.sin(t * 8) * 0.2
  ctx.shadowBlur = 15
  ctx.shadowColor = '#9b59ff'
  ctx.lineCap = 'round'
  // Horizontal
  ctx.beginPath()
  ctx.moveTo(cx - 25, cy)
  ctx.lineTo(cx + 25, cy)
  ctx.stroke()
  // Vertical
  ctx.beginPath()
  ctx.moveTo(cx, cy - 25)
  ctx.lineTo(cx, cy + 25)
  ctx.stroke()

  ctx.restore()
  spawnParticles(cx, cy, '#9b59ff', '#c89bff', 2, 2)
}

// ── Component ────────────────────────────────────────────────────────────────

export default function JutsuEffect({ jutsuId, activated, landmarks, canvasWidth, canvasHeight }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef   = useRef<number>(0)
  const tRef      = useRef(0)
  const lastTime  = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const draw = (now: number) => {
      animRef.current = requestAnimationFrame(draw)
      const dt = Math.min((now - lastTime.current) / 1000, 0.05)
      lastTime.current = now
      tRef.current += dt

      ctx.clearRect(0, 0, canvasWidth, canvasHeight)

      if (!activated || !landmarks) return

      // Get palm center (landmark 9 = middle finger MCP)
      const palm = landmarks[9]
      // Mirror x since video is mirrored
      const cx = (1 - palm.x) * canvasWidth
      const cy = palm.y * canvasHeight

      const t = tRef.current

      switch (jutsuId) {
        case 'chidori':  drawChidori(ctx, cx, cy, t);  break
        case 'rasengan': drawRasengan(ctx, cx, cy, t); break
        case 'fire':     drawFire(ctx, cx, cy, t);     break
        case 'shadow':   drawShadowClone(ctx, cx, cy, t); break
      }

      updateParticles(dt)
      drawParticles(ctx)
    }

    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [jutsuId, activated, landmarks, canvasWidth, canvasHeight])

  // Clear particles when deactivated
  useEffect(() => {
    if (!activated) particles.splice(0, particles.length)
  }, [activated])

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      className="absolute inset-0 pointer-events-none z-10"
    />
  )
}
