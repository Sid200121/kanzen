import type { JutsuConfig, JutsuId } from '../lib/jutsuConfig'

interface Props {
  jutsu: JutsuConfig
  isActive: boolean
  onSelect: (id: JutsuId) => void
}

const COLOR_MAP: Record<string, string> = {
  chidori: 'border-chidori/40 bg-chidori/5 hover:bg-chidori/10 hover:border-chidori/70',
  rasengan: 'border-rasengan/40 bg-rasengan/5 hover:bg-rasengan/10 hover:border-rasengan/70',
  fire:    'border-fire/40 bg-fire/5 hover:bg-fire/10 hover:border-fire/70',
  shadow:  'border-shadow/40 bg-shadow/5 hover:bg-shadow/10 hover:border-shadow/70',
}

const ACTIVE_MAP: Record<string, string> = {
  chidori: 'border-chidori bg-chidori/15 box-glow-chidori',
  rasengan: 'border-rasengan bg-rasengan/15 box-glow-rasengan',
  fire:    'border-fire bg-fire/15 box-glow-fire',
  shadow:  'border-shadow bg-shadow/15 box-glow-shadow',
}

const STEPS_COUNT: Record<string, number> = {
  chidori: 4, rasengan: 3, fire: 6, shadow: 1
}

export default function JutsuCard({ jutsu, isActive, onSelect }: Props) {
  const baseClass = isActive ? ACTIVE_MAP[jutsu.id] : COLOR_MAP[jutsu.id]

  return (
    <button
      onClick={() => onSelect(jutsu.id)}
      className={`w-full text-left rounded-xl border p-3 transition-all duration-200 cursor-pointer ${baseClass}`}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div>
          <div
            className="font-display text-xl tracking-wider leading-tight"
            style={{ color: jutsu.color }}
          >
            {jutsu.name}
          </div>
          <div className="font-jp text-[10px] text-white/30 tracking-[0.3em] mt-0.5">
            {jutsu.nameJp}
          </div>
        </div>
        {isActive && (
          <div
            className="text-[10px] font-mono px-2 py-0.5 rounded-full border mt-1 flex-shrink-0"
            style={{ color: jutsu.color, borderColor: jutsu.color + '66' }}
          >
            ACTIVE
          </div>
        )}
      </div>

      <div className="text-white/40 text-[11px] font-mono">{jutsu.subtitle}</div>

      <div className="flex items-center gap-1 mt-2">
        {Array.from({ length: STEPS_COUNT[jutsu.id] }).map((_, i) => (
          <div
            key={i}
            className="h-0.5 rounded-full flex-1"
            style={{ background: isActive ? jutsu.color : '#1c1c2e' }}
          />
        ))}
        <span className="text-white/20 text-[10px] font-mono ml-1">
          {STEPS_COUNT[jutsu.id]} signs
        </span>
      </div>
    </button>
  )
}
