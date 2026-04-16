// Renders an animated SVG hand showing the exact finger position for a gesture
// Each gesture maps to a specific finger state: 1 = up/extended, 0 = curled, 0.5 = half

import type { GestureName } from '../lib/gestures'

interface FingerState {
  thumb: number   // 0 = curled, 1 = extended
  index: number
  middle: number
  ring: number
  pinky: number
  label: string
  hint: string    // short instruction text
}

const GESTURE_SHAPES: Record<string, FingerState> = {
  open_palm: {
    thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1,
    label: 'Open Palm',
    hint: 'All fingers spread wide, palm facing camera'
  },
  fist: {
    thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0,
    label: 'Fist',
    hint: 'Curl all fingers into a tight fist'
  },
  half_curl: {
    thumb: 1, index: 0.5, middle: 0.5, ring: 0.5, pinky: 0.5,
    label: 'Half Curl',
    hint: 'Fingers halfway bent, like holding a ball'
  },
  ox: {
    thumb: 1, index: 1, middle: 0, ring: 0, pinky: 1,
    label: 'Ox',
    hint: 'Index + pinky up, thumb out — devil horns'
  },
  two_fingers: {
    thumb: 0, index: 1, middle: 1, ring: 0, pinky: 0,
    label: 'Rabbit',
    hint: 'Index + middle fingers up, others curled'
  },
  monkey: {
    thumb: 0, index: 1, middle: 1, ring: 1, pinky: 1,
    label: 'Monkey',
    hint: 'Four fingers up, thumb tucked in'
  },
  cross_seal: {
    thumb: 0, index: 1, middle: 1, ring: 0, pinky: 0,
    label: 'Cross Seal',
    hint: 'Index + middle up and pressed together tightly'
  },
  snake: {
    thumb: 1, index: 1, middle: 0, ring: 0, pinky: 0,
    label: 'Snake',
    hint: 'Thumb + index up like a gun, others curled'
  },
  ram: {
    thumb: 0, index: 1, middle: 1, ring: 0, pinky: 0,
    label: 'Ram',
    hint: 'Index + middle up with slight spread'
  },
  boar: {
    thumb: 1, index: 0, middle: 0, ring: 0, pinky: 1,
    label: 'Boar',
    hint: 'Only thumb + pinky out, others fully curled'
  },
  horse: {
    thumb: 1, index: 1, middle: 0, ring: 0, pinky: 1,
    label: 'Horse',
    hint: 'Thumb + index + pinky extended'
  },
  tiger_diamond: {
    thumb: 1, index: 1, middle: 0, ring: 0, pinky: 0,
    label: 'Tiger',
    hint: 'Thumb + index form an L shape, wide apart'
  },
}

interface Props {
  gesture: GestureName
  color: string
  size?: number
  animate?: boolean
}

export default function HandSignDiagram({ gesture, color, size = 140, animate = true }: Props) {
  const shape = GESTURE_SHAPES[gesture] ?? GESTURE_SHAPES['open_palm']

  // Finger geometry: [angle_deg, length_ratio, base_x_offset]
  const fingers = [
    { name: 'thumb',  angle: -55, lengthRatio: 0.58, bx: -18, by: 8,  state: shape.thumb  },
    { name: 'index',  angle: -15, lengthRatio: 0.82, bx: -10, by: -4, state: shape.index  },
    { name: 'middle', angle:  0,  lengthRatio: 0.90, bx:  0,  by: -6, state: shape.middle },
    { name: 'ring',   angle:  14, lengthRatio: 0.84, bx:  10, by: -4, state: shape.ring   },
    { name: 'pinky',  angle:  28, lengthRatio: 0.65, bx:  19, by: 0,  state: shape.pinky  },
  ]

  const cx = size / 2
  const cy = size / 2 + 10
  const palmW = size * 0.28
  const palmH = size * 0.24
  const maxLen = size * 0.36

  const getFingerPath = (f: typeof fingers[0]) => {
    const rad = (f.angle - 90) * Math.PI / 180
    const baseX = cx + f.bx
    const baseY = cy - palmH * 0.4 + f.by

    if (f.state === 0) {
      // Curled — short arc downward
      const cx2 = baseX + Math.cos(rad) * maxLen * f.lengthRatio * 0.3
      const cy2 = baseY + maxLen * f.lengthRatio * 0.5
      return {
        type: 'curled' as const,
        x1: baseX, y1: baseY,
        cpx: cx2, cpy: cy2,
        x2: baseX + f.bx * 0.3, y2: baseY + maxLen * f.lengthRatio * 0.35,
        tipX: baseX + f.bx * 0.2,
        tipY: baseY + maxLen * f.lengthRatio * 0.35,
      }
    }

    const extFactor = f.state === 0.5 ? 0.5 : 1
    const tipX = baseX + Math.cos(rad) * maxLen * f.lengthRatio * extFactor
    const tipY = baseY + Math.sin(rad) * maxLen * f.lengthRatio * extFactor

    return {
      type: 'extended' as const,
      x1: baseX, y1: baseY,
      tipX, tipY,
      cpx: 0, cpy: 0, x2: 0, y2: 0,
    }
  }

  const colorFade = color + '33'
  const colorMid  = color + '88'

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={animate ? 'drop-shadow-lg' : ''}
        style={animate ? { filter: `drop-shadow(0 0 8px ${color}66)` } : {}}
      >
        {/* Palm */}
        <ellipse
          cx={cx}
          cy={cy + 4}
          rx={palmW}
          ry={palmH}
          fill={colorFade}
          stroke={color}
          strokeWidth="1.5"
          opacity="0.9"
        />

        {/* Wrist */}
        <rect
          x={cx - palmW * 0.7}
          y={cy + palmH - 2}
          width={palmW * 1.4}
          height={size * 0.14}
          rx="4"
          fill={colorFade}
          stroke={color}
          strokeWidth="1"
          opacity="0.6"
        />

        {/* Fingers */}
        {fingers.map((f) => {
          const path = getFingerPath(f)

          if (path.type === 'curled') {
            return (
              <g key={f.name}>
                <path
                  d={`M ${path.x1} ${path.y1} Q ${path.cpx} ${path.cpy} ${path.x2} ${path.y2}`}
                  fill="none"
                  stroke={colorMid}
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity="0.5"
                />
                <circle cx={path.tipX} cy={path.tipY} r="3" fill={colorMid} opacity="0.4" />
              </g>
            )
          }

          return (
            <g key={f.name}>
              {/* Finger body */}
              <line
                x1={path.x1} y1={path.y1}
                x2={path.tipX} y2={path.tipY}
                stroke={f.state === 0.5 ? colorMid : color}
                strokeWidth={f.state === 1 ? 7 : 5}
                strokeLinecap="round"
                opacity={f.state === 0.5 ? 0.6 : 1}
              />
              {/* Knuckle dot */}
              <circle
                cx={path.x1 + (path.tipX - path.x1) * 0.45}
                cy={path.y1 + (path.tipY - path.y1) * 0.45}
                r="3"
                fill={color}
                opacity="0.5"
              />
              {/* Fingertip */}
              <circle
                cx={path.tipX}
                cy={path.tipY}
                r={f.state === 1 ? 4.5 : 3}
                fill={f.state === 1 ? color : colorMid}
                opacity={f.state === 1 ? 1 : 0.6}
              >
                {animate && f.state === 1 && (
                  <animate
                    attributeName="r"
                    values={`${f.state === 1 ? 4.5 : 3};${f.state === 1 ? 6 : 4};${f.state === 1 ? 4.5 : 3}`}
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                )}
              </circle>
            </g>
          )
        })}

        {/* Palm center glow dot */}
        <circle cx={cx} cy={cy + 2} r="4" fill={color} opacity="0.3">
          {animate && (
            <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite" />
          )}
        </circle>
      </svg>

      {/* Sign label */}
      <div className="text-center">
        <div className="font-display text-lg tracking-wider" style={{ color }}>
          {shape.label}
        </div>
        <div className="text-[11px] text-white/35 mt-1 leading-relaxed max-w-[130px] text-center">
          {shape.hint}
        </div>
      </div>
    </div>
  )
}
