import type { ViewMode } from '../types'

const MODES: {
  id: ViewMode
  label: string
  short: string
  hint: string
}[] = [
  { id: 'cosmos', label: '星图漫游', short: '星图', hint: '1' },
  { id: 'gallery', label: '灵感画廊', short: '画廊', hint: '2' },
  { id: 'gacha', label: '灵感盲盒', short: '盲盒', hint: '3' },
]

interface Props {
  mode: ViewMode
  onChange: (m: ViewMode) => void
}

export function ModeSwitcher({ mode, onChange }: Props) {
  return (
    <div className="glass inline-flex shrink-0 rounded-2xl p-0.5 sm:p-1">
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          data-active={mode === m.id}
          onClick={() => onChange(m.id)}
          className="mode-pill focus-ring rounded-xl border border-transparent px-2.5 py-1.5 text-xs text-mist/70 transition sm:px-3 sm:py-2 sm:text-sm md:px-4"
        >
          <span className="font-medium sm:hidden">{m.short}</span>
          <span className="hidden font-medium sm:inline">{m.label}</span>
          <span className="ml-1.5 hidden font-mono text-[10px] opacity-40 md:inline">
            {m.hint}
          </span>
        </button>
      ))}
    </div>
  )
}
