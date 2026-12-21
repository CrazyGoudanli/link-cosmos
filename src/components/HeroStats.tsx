import { motion } from 'framer-motion'
import { CATEGORY_THEMES } from '../lib/categories'

interface Props {
  total: number
  curated: number
  pending: number
  platforms: { name: string; count: number }[]
  categoryCounts: Record<string, number>
  onCategory: (name: string) => void
}

export function HeroStats({
  total,
  curated,
  pending,
  platforms,
  categoryCounts,
  onCategory,
}: Props) {
  return (
    <section className="relative overflow-hidden px-3 pb-2 pt-3 sm:px-4 sm:pt-5 md:px-6 md:pt-7">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono text-[10px] uppercase tracking-[0.35em] text-teal sm:text-[11px]"
            >
              Link Cosmos · 灵感星图
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="font-display mt-1.5 text-3xl font-extrabold leading-[1.05] tracking-tight text-white sm:mt-2 sm:text-4xl md:text-6xl"
            >
              呆胶布的
              <span className="bg-gradient-to-r from-teal via-sky to-amber bg-clip-text text-transparent">
                知识游乐场
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="mt-2 max-w-xl text-sm leading-relaxed text-mist/70 sm:mt-3 md:text-base"
            >
              {total} 枚真实书签，铺成九座行星星团。漫游星图、翻灵感画廊，或扭一颗盲盒——把你感兴趣的带走。
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="grid grid-cols-3 gap-2 sm:gap-3"
          >
            <Stat label="书签" value={String(total)} accent="text-teal" />
            <Stat label="已整理" value={String(curated)} accent="text-sky" />
            <Stat label="待补充" value={String(pending)} accent="text-amber" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-3 flex gap-2 overflow-x-auto scrollbar-thin pb-1 sm:mt-5 sm:flex-wrap sm:overflow-visible"
        >
          {CATEGORY_THEMES.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => onCategory(c.name)}
              className="group flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs transition hover:border-white/25"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: c.color, boxShadow: `0 0 10px ${c.color}` }}
              />
              <span className="text-mist/80 group-hover:text-white">{c.short}</span>
              <span className="font-mono text-mist/40">
                {categoryCounts[c.name] ?? 0}
              </span>
            </button>
          ))}
        </motion.div>

        <div className="mt-2 hidden flex-wrap gap-3 text-[11px] text-mist/45 sm:mt-3 sm:flex">
          {platforms.map((p) => (
            <span key={p.name}>
              {p.name} <strong className="text-mist/70">{p.count}</strong>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string
  value: string
  accent: string
}) {
  return (
    <div className="glass rounded-2xl px-3 py-3 text-center sm:px-4">
      <div className={`font-display text-2xl font-bold md:text-3xl ${accent}`}>
        {value}
      </div>
      <div className="mt-0.5 text-[11px] text-mist/55">{label}</div>
    </div>
  )
}
