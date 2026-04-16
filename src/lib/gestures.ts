// MediaPipe gives us 21 landmarks per hand, each {x, y, z} normalized 0-1
// This file converts those 21 points into named gesture states

export interface Landmark { x: number; y: number; z: number }

// ── Finger state helpers ────────────────────────────────────────────────────

/** Returns true if finger tip is clearly above its PIP joint (extended) */
export function isFingerUp(lm: Landmark[], tip: number, pip: number): boolean {
  return lm[tip].y < lm[pip].y - 0.02
}

/** Returns true if finger tip is clearly below its MCP joint (curled) */
export function isFingerCurled(lm: Landmark[], tip: number, mcp: number): boolean {
  return lm[tip].y > lm[mcp].y - 0.01
}

/** Euclidean distance between two landmarks (normalized) */
export function dist(a: Landmark, b: Landmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
}

/** Thumb extended: tip clearly to the side of IP joint */
export function isThumbUp(lm: Landmark[]): boolean {
  return dist(lm[4], lm[3]) > 0.04
}

// Individual finger checks (index=8/6, middle=12/10, ring=16/14, pinky=20/18)
export const finger = {
  index:  (lm: Landmark[]) => isFingerUp(lm, 8, 6),
  middle: (lm: Landmark[]) => isFingerUp(lm, 12, 10),
  ring:   (lm: Landmark[]) => isFingerUp(lm, 16, 14),
  pinky:  (lm: Landmark[]) => isFingerUp(lm, 20, 18),
  thumb:  (lm: Landmark[]) => isThumbUp(lm),
}

export const curled = {
  index:  (lm: Landmark[]) => isFingerCurled(lm, 8, 5),
  middle: (lm: Landmark[]) => isFingerCurled(lm, 12, 9),
  ring:   (lm: Landmark[]) => isFingerCurled(lm, 16, 13),
  pinky:  (lm: Landmark[]) => isFingerCurled(lm, 20, 17),
}

// ── Named gesture detectors ─────────────────────────────────────────────────

export type GestureName =
  | 'open_palm'
  | 'fist'
  | 'index_only'
  | 'two_fingers'
  | 'three_fingers'
  | 'thumb_index_pinch'
  | 'cross_seal'
  | 'tiger_diamond'
  | 'snake'
  | 'ox'
  | 'ram'
  | 'monkey'
  | 'boar'
  | 'horse'
  | 'half_curl'
  | 'unknown'

export function detectGesture(lm: Landmark[]): GestureName {
  const idx   = finger.index(lm)
  const mid   = finger.middle(lm)
  const rng   = finger.ring(lm)
  const pnk   = finger.pinky(lm)
  const thm   = finger.thumb(lm)

  const cIdx  = curled.index(lm)
  const cMid  = curled.middle(lm)
  const cRng  = curled.ring(lm)
  const cPnk  = curled.pinky(lm)

  // Open palm — all 5 up
  if (idx && mid && rng && pnk && thm) return 'open_palm'

  // Fist — all curled
  if (cIdx && cMid && cRng && cPnk && !thm) return 'fist'

  // Index only
  if (idx && !mid && !rng && !pnk) return 'index_only'

  // Two fingers (index + middle like a peace/rabbit sign)
  if (idx && mid && !rng && !pnk) return 'two_fingers'

  // Three fingers
  if (idx && mid && rng && !pnk) return 'three_fingers'

  // Pinch (thumb + index close)
  if (dist(lm[4], lm[8]) < 0.07 && !mid) return 'thumb_index_pinch'

  // Cross seal — index and middle up and very close together (shadow clone)
  if (idx && mid && !rng && !pnk) {
    const spread = Math.abs(lm[8].x - lm[12].x)
    if (spread < 0.04) return 'cross_seal'
    return 'two_fingers'
  }

  // Half curl — partial grip (rasengan wind-up)
  const tipToMcp = dist(lm[8], lm[5])
  if (tipToMcp > 0.05 && tipToMcp < 0.12 && !idx && !mid) return 'half_curl'

  // Snake — index up, thumb out, others curled (hands clasped gesture approximation: index pointing up)
  if (idx && !mid && !rng && !pnk && thm) return 'snake'

  // Ox — index + pinky up (devil horns)
  if (idx && !mid && !rng && pnk) return 'ox'

  // Ram — index + middle up, slight separation
  if (idx && mid && !rng && !pnk) return 'ram'

  // Boar — thumb + pinky out
  if (!idx && !mid && !rng && pnk && thm) return 'boar'

  // Horse — thumb + index + pinky
  if (idx && !mid && !rng && pnk && thm) return 'horse'

  // Tiger — thumb + index forming L, others curled
  if (thm && idx && !mid && !rng && !pnk) {
    const angle = Math.abs(lm[4].x - lm[8].x)
    if (angle > 0.06) return 'tiger_diamond'
  }

  // Monkey — all fingers spread but slightly bent
  if (idx && mid && rng && pnk && !thm) return 'monkey'

  return 'unknown'
}
