import type { GestureName } from './gestures'

export type JutsuId = 'chidori' | 'rasengan' | 'fire' | 'shadow'

export interface JutsuStep {
  gesture: GestureName
  label: string         // display name of the sign
  labelJp: string       // Japanese name
  holdMs: number        // how long to hold this sign (ms)
}

export interface JutsuConfig {
  id: JutsuId
  name: string
  nameJp: string
  subtitle: string
  color: string         // primary glow / accent color
  colorSecondary: string
  steps: JutsuStep[]
  timeoutMs: number     // reset sequence if no progress in this long
  description: string
  character: string
}

export const JUTSU_LIST: JutsuConfig[] = [
  {
    id: 'chidori',
    name: 'Chidori',
    nameJp: '千鳥',
    subtitle: 'Lightning Blade',
    color: '#00cfff',
    colorSecondary: '#7ee8ff',
    character: 'Sasuke Uchiha',
    description: 'A technique that channels lightning-natured chakra to the hand.',
    timeoutMs: 4000,
    steps: [
      { gesture: 'ox',         label: 'Ox',       labelJp: '丑', holdMs: 600 },
      { gesture: 'two_fingers',label: 'Rabbit',   labelJp: '卯', holdMs: 600 },
      { gesture: 'monkey',     label: 'Monkey',   labelJp: '申', holdMs: 600 },
      { gesture: 'open_palm',  label: 'Release',  labelJp: '解', holdMs: 1000 },
    ]
  },
  {
    id: 'rasengan',
    name: 'Rasengan',
    nameJp: '螺旋丸',
    subtitle: 'Spiraling Sphere',
    color: '#ff6b00',
    colorSecondary: '#ffaa55',
    character: 'Naruto Uzumaki',
    description: 'A spinning ball of chakra formed and held in the palm of one\'s hand.',
    timeoutMs: 5000,
    steps: [
      { gesture: 'open_palm',       label: 'Channel', labelJp: '集', holdMs: 800 },
      { gesture: 'half_curl',       label: 'Rotate',  labelJp: '転', holdMs: 800 },
      { gesture: 'fist',            label: 'Compress',labelJp: '圧', holdMs: 1200 },
    ]
  },
  {
    id: 'fire',
    name: 'Fireball Jutsu',
    nameJp: '豪火球の術',
    subtitle: 'Fire Style',
    color: '#ff2d00',
    colorSecondary: '#ff8c00',
    character: 'Sasuke Uchiha',
    description: 'A stream of fire shaped into a giant ball is expelled from the mouth.',
    timeoutMs: 6000,
    steps: [
      { gesture: 'snake',        label: 'Snake',  labelJp: '巳', holdMs: 500 },
      { gesture: 'ram',          label: 'Ram',    labelJp: '未', holdMs: 500 },
      { gesture: 'monkey',       label: 'Monkey', labelJp: '申', holdMs: 500 },
      { gesture: 'boar',         label: 'Boar',   labelJp: '亥', holdMs: 500 },
      { gesture: 'horse',        label: 'Horse',  labelJp: '午', holdMs: 500 },
      { gesture: 'tiger_diamond',label: 'Tiger',  labelJp: '寅', holdMs: 800 },
    ]
  },
  {
    id: 'shadow',
    name: 'Shadow Clone',
    nameJp: '影分身の術',
    subtitle: 'Shadow Clone Jutsu',
    color: '#9b59ff',
    colorSecondary: '#c89bff',
    character: 'Naruto Uzumaki',
    description: 'Creates physical copies of the user, each with its own chakra.',
    timeoutMs: 4000,
    steps: [
      { gesture: 'cross_seal', label: 'Cross Seal', labelJp: '印', holdMs: 2000 },
    ]
  },
]

export const JUTSU_MAP = Object.fromEntries(
  JUTSU_LIST.map(j => [j.id, j])
) as Record<JutsuId, JutsuConfig>
