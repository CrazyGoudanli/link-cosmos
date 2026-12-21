import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORY_THEMES, themeByCategory } from '../lib/categories'
import type { Bookmark } from '../types'

interface Props {
  pool: Bookmark[]
  onSelect: (item: Bookmark) => void
  onTogglePick: (id: string) => void
  picked: Set<string>
  onDrawSound: () => void
  /** Increment to trigger a draw from outside (keyboard). */
  drawTrigger?: number
}

function pickRandom(pool: Bookmark[], n: number): Bookmark[] {
  const copy = [...pool]
  const out: Bookmark[] = []
  while (out.length < n && copy.length) {
    const i = Math.floor(Math.random() * copy.length)
    out.push(copy.splice(i, 1)[0])
  }
  return out
}

export function Gacha({
  pool,
  onSelect,
  onTogglePick,
  picked,
  onDrawSound,
  drawTrigger = 0,
}: Props) {
  const [category, setCategory] = useState<string>('全宇宙随机')
  const [count, setCount] = useState<1 | 3>(1)
  const [drawing, setDrawing] = useState(false)
  const [results, setResults] = useState<Bookmark[]>([])
  const [shake, setShake] = useState(false)
  const drawingLock = useRef(false)
  const resultsRef = useRef<HTMLDivElement>(null)

  const activePool = useMemo(() => {
    if (category === '全宇宙随机') return pool
    return pool.filter((p) => p.category === category)
  }, [pool, category])

  const draw = async () => {
    if (drawingLock.current || !activePool.length) return
    drawingLock.current = true
    setDrawing(true)
    setShake(true)
    setResults([])
    onDrawSound()
    await new Promise((r) => setTimeout(r, 650))
    setShake(false)
    setResults(pickRandom(activePool, count))
    setDrawing(false)
    drawingLock.current = false
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
  }

  const lastTrigger = useRef(drawTrigger)
  useEffect(() => {
    if (drawTrigger > lastTrigger.current) {
      lastTrigger.current = drawTrigger
      void draw()
    } else {
      lastTrigger.current = drawTrigger
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawTrigger])

  return (
    <div className="flex h-auto flex-col gap-4 overflow-y-auto scrollbar-thin lg:h-full lg:flex-row lg:overflow-hidden">
      <div className="gacha-machine relative flex w-full shrink-0 flex-col items-center justify-center overflow-hidden rounded-3xl p-5 sm:p-6 lg:h-full lg:w-[42%] lg:overflow-y-auto">
        <div className="pointer-events-none absolute -left-10 top-10 h-40 w-40 rounded-full bg-teal/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-8 bottom-8 h-36 w-36 rounded-full bg-amber/10 blur-3xl" />

        <p className="font-display text-xs uppercase tracking-[0.25em] text-teal/80">
          灵感盲盒
        </p>
        <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl md:text-3xl">
          扭一颗灵感星
        </h2>
        <p className="mt-2 max-w-sm text-center text-sm text-mist/65">
          从 {activePool.length} 枚精选里抽取惊喜。可选品类，单抽或三连。
        </p>

        <div
          className={`relative mt-5 flex h-28 w-28 items-center justify-center rounded-full border-4 border-teal/30 bg-gradient-to-b from-[#1e2a44] to-[#0a101c] shadow-inner sm:mt-8 sm:h-40 sm:w-40 ${
            shake ? 'animate-capsule' : ''
          }`}
        >
          <div className="absolute inset-3 rounded-full border border-white/10" />
          <motion.div
            animate={drawing ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            className="font-display text-4xl text-amber sm:text-5xl"
          >
            ★
          </motion.div>
          {drawing && (
            <span className="absolute inset-0 animate-[pulse-ring_0.7s_ease-out_infinite] rounded-full border border-teal/50" />
          )}
        </div>

        <div className="mt-5 flex w-full max-w-sm flex-col gap-3 sm:mt-6">
          <label className="text-xs text-mist/60">品类</label>
          <select
            className="focus-ring w-full rounded-xl border border-white/10 bg-[#0a101c] px-3 py-2.5 text-sm text-white"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="全宇宙随机">全宇宙随机</option>
            {CATEGORY_THEMES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            {([1, 3] as const).map((n) => (
              <button
                key={n}
                type="button"
                className={`focus-ring flex-1 rounded-xl border px-3 py-2 text-sm ${
                  count === n
                    ? 'border-amber/50 bg-amber/15 text-amber'
                    : 'border-white/10 text-mist/70 hover:border-white/25'
                }`}
                onClick={() => setCount(n)}
              >
                {n === 1 ? '单抽 ×1' : '三连 ×3'}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={drawing || !activePool.length}
            onClick={() => void draw()}
            className="focus-ring group relative mt-1 overflow-hidden rounded-2xl bg-gradient-to-r from-teal via-sky to-amber px-4 py-3.5 font-display text-base font-bold text-[#061018] disabled:opacity-50"
          >
            <span className="relative z-10">
              {drawing ? '星尘汇聚中…' : '拉动拉杆 · 抽取灵感'}
            </span>
          </button>
          <p className="text-center text-[11px] text-mist/45">
            快捷键 <kbd className="font-mono text-teal/80">Space</kbd> /{' '}
            <kbd className="font-mono text-teal/80">G</kbd>
          </p>
        </div>
      </div>

      <div
        ref={resultsRef}
        className="flex min-h-[280px] w-full flex-1 flex-col gap-3 rounded-3xl border border-white/10 bg-black/20 p-4 lg:min-h-0"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-white">
            抽中的灵感
          </h3>
          <span className="text-xs text-mist/50">{results.length} 枚</span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin">
          <AnimatePresence mode="popLayout">
            {!results.length && !drawing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-40 flex-col items-center justify-center text-center text-mist/50 sm:h-48"
              >
                <div className="mb-3 text-4xl opacity-40">✦</div>
                等待一次抽取……或许下一颗会改变你的轨迹。
              </motion.div>
            )}
            <div className="grid gap-3">
              {results.map((item, idx) => {
                const theme = themeByCategory[item.category]
                return (
                  <motion.div
                    key={`${item.id}-${idx}`}
                    initial={{ rotateY: 90, opacity: 0, y: 20 }}
                    animate={{ rotateY: 0, opacity: 1, y: 0 }}
                    transition={{
                      delay: idx * 0.12,
                      type: 'spring',
                      stiffness: 160,
                      damping: 16,
                    }}
                    className="rounded-2xl border border-white/10 bg-[#0c1220]/9 p-4"
                    style={{
                      boxShadow: `0 0 0 1px ${theme?.color ?? '#2EE6C7'}33, 0 20px 40px rgba(0,0,0,0.25)`,
                    }}
                  >
                    <div className="mb-1 text-xs" style={{ color: theme?.color }}>
                      {item.category} · {item.platform}
                    </div>
                    <h4 className="text-base font-semibold text-white">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-sm text-mist/65">{item.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="focus-ring rounded-lg border border-white/15 px-3 py-1.5 text-xs hover:border-teal/40"
                        onClick={() => onSelect(item)}
                      >
                        查看详情
                      </button>
                      <button
                        type="button"
                        className={`focus-ring rounded-lg border px-3 py-1.5 text-xs ${
                          picked.has(item.id)
                            ? 'border-amber/40 bg-amber/15 text-amber'
                            : 'border-white/15 hover:border-amber/40'
                        }`}
                        onClick={() => onTogglePick(item.id)}
                      >
                        {picked.has(item.id) ? '已加入精选' : '加入精选'}
                      </button>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="focus-ring rounded-lg border border-teal/30 bg-teal/10 px-3 py-1.5 text-xs text-teal"
                      >
                        访问原链接
                      </a>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
