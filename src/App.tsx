import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import raw from './data/bookmarks.json'
import { CosmosMap } from './components/CosmosMap'
import { FilterBar } from './components/FilterBar'
import { Gacha } from './components/Gacha'
import { Gallery } from './components/Gallery'
import { HeroStats } from './components/HeroStats'
import { Inspector } from './components/Inspector'
import { ModeSwitcher } from './components/ModeSwitcher'
import { PickList } from './components/PickList'
import { usePickList } from './hooks/usePickList'
import { useSound } from './hooks/useSound'
import { CATEGORY_THEMES } from './lib/categories'
import { matchesQuery, sortBookmarks, type SortKey } from './lib/search'
import type { Bookmark, BookmarkDataset, ViewMode } from './types'

const data = raw as BookmarkDataset

export default function App() {
  const [mode, setMode] = useState<ViewMode>('cosmos')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [platform, setPlatform] = useState<string | null>(null)
  const [tag, setTag] = useState<string | null>(null)
  const [sort, setSort] = useState<SortKey>('newest')
  const [includePending, setIncludePending] = useState(false)
  const [selected, setSelected] = useState<Bookmark | null>(null)
  const [picksOpen, setPicksOpen] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [gachaNonce, setGachaNonce] = useState(0)
  const searchRef = useRef<HTMLInputElement>(null)

  const picks = usePickList()
  const sound = useSound()

  const all = data.items
  const pendingCount = useMemo(
    () => all.filter((i) => i.status === '待补充').length,
    [all],
  )
  const curatedCount = all.length - pendingCount

  const categoryCounts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const it of all) m[it.category] = (m[it.category] ?? 0) + 1
    return m
  }, [all])

  const platformStats = useMemo(() => {
    const m = new Map<string, number>()
    for (const it of all) m.set(it.platform, (m.get(it.platform) ?? 0) + 1)
    return [...m.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
  }, [all])

  const filtered = useMemo(() => {
    let list = all.filter((it) => {
      if (!includePending && it.status === '待补充') return false
      if (category && it.category !== category) return false
      if (platform && it.platform !== platform) return false
      if (tag && !it.tags.includes(tag)) return false
      if (!matchesQuery(it, query)) return false
      return true
    })
    list = sortBookmarks(list, sort)
    return list
  }, [all, includePending, category, platform, tag, query, sort])

  const tagCloud = useMemo(() => {
    const m = new Map<string, number>()
    for (const it of filtered) {
      for (const t of it.tags) m.set(t, (m.get(t) ?? 0) + 1)
    }
    return [...m.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
  }, [filtered])

  const pickItems = useMemo(
    () => all.filter((i) => picks.picks.includes(i.id)),
    [all, picks.picks],
  )

  const pickSet = useMemo(() => new Set(picks.picks), [picks.picks])

  const gachaPool = useMemo(
    () => all.filter((i) => includePending || i.status === '已整理'),
    [all, includePending],
  )

  const cycleMode = useCallback(() => {
    const order: ViewMode[] = ['cosmos', 'gallery', 'gacha']
    const i = order.indexOf(mode)
    setMode(order[(i + 1) % order.length])
    sound.whoosh()
  }, [mode, sound])

  const jumpCategory = useCallback(
    (index: number) => {
      const t = CATEGORY_THEMES[index]
      if (!t) return
      setCategory(t.name)
      setMode((m) => (m === 'gacha' ? 'gallery' : m))
      sound.click()
    },
    [sound],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const typing =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable

      if (e.key === 'Escape') {
        if (selected) {
          setSelected(null)
          return
        }
        if (picksOpen) {
          setPicksOpen(false)
          return
        }
        if (showShortcuts) {
          setShowShortcuts(false)
          return
        }
      }

      if (typing) return

      if (e.key === '/') {
        e.preventDefault()
        setMode('gallery')
        requestAnimationFrame(() => searchRef.current?.focus())
        return
      }
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault()
        setShowShortcuts((v) => !v)
        return
      }
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault()
        cycleMode()
        return
      }
      if (e.key === ' ' || e.key.toLowerCase() === 'g') {
        e.preventDefault()
        if (mode !== 'gacha') {
          setMode('gacha')
          sound.whoosh()
          setTimeout(() => setGachaNonce((n) => n + 1), 280)
        } else {
          setGachaNonce((n) => n + 1)
        }
        return
      }
      if (e.key >= '1' && e.key <= '9') {
        jumpCategory(Number(e.key) - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, picksOpen, showShortcuts, cycleMode, jumpCategory, mode, sound])

  const onTagClick = (t: string) => {
    setTag(t)
    setMode('gallery')
    setSelected(null)
    sound.click()
  }

  return (
    <div className="cosmos-bg relative min-h-screen">
      <div className="noise-overlay" />

      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#05070f]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4 sm:py-3 md:px-6">
          <div className="flex min-w-0 shrink items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal/30 to-amber/20 text-sm text-teal sm:h-8 sm:w-8">
              ✦
            </span>
            <div className="hidden leading-tight min-[420px]:block">
              <div className="font-display whitespace-nowrap text-sm font-bold text-white">
                Link Cosmos
              </div>
              <div className="hidden text-[10px] text-mist/45 sm:block">
                呆胶布 · 灵感星图
              </div>
            </div>
          </div>

          <div className="mx-auto">
            <ModeSwitcher
              mode={mode}
              onChange={(m) => {
                setMode(m)
                sound.whoosh()
              }}
            />
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              className="focus-ring glass hidden rounded-xl px-2.5 py-2 text-xs sm:inline-flex"
              onClick={sound.toggleMute}
              title="音效开关"
            >
              {sound.muted ? '音效关' : '音效开'}
            </button>
            <button
              type="button"
              className="focus-ring glass hidden rounded-xl px-2.5 py-2 text-xs sm:inline-flex"
              onClick={() => setShowShortcuts(true)}
            >
              ?
            </button>
            <button
              type="button"
              className="focus-ring relative rounded-xl border border-amber/30 bg-amber/10 px-2.5 py-1.5 text-xs font-medium text-amber sm:px-3 sm:py-2"
              onClick={() => setPicksOpen(true)}
            >
              精选
              {picks.picks.length > 0 && (
                <span className="ml-1 rounded-md bg-amber/25 px-1.5 py-0.5 font-mono sm:ml-1.5">
                  {picks.picks.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <HeroStats
        total={data.meta.total}
        curated={curatedCount}
        pending={pendingCount}
        platforms={platformStats}
        categoryCounts={categoryCounts}
        onCategory={(name) => {
          setCategory(name)
          setMode('cosmos')
          sound.click()
        }}
      />

      <main className="mx-auto max-w-[1400px] px-4 pb-10 md:px-6">
        {mode === 'gallery' && (
          <div className="mb-4">
            <FilterBar
              query={query}
              onQuery={setQuery}
              category={category}
              onCategory={setCategory}
              platform={platform}
              onPlatform={setPlatform}
              tag={tag}
              onTag={setTag}
              tags={tagCloud}
              platforms={platformStats}
              categoryCounts={categoryCounts}
              sort={sort}
              onSort={setSort}
              includePending={includePending}
              onIncludePending={setIncludePending}
              pendingCount={pendingCount}
              resultCount={filtered.length}
              searchRef={searchRef as RefObject<HTMLInputElement | null>}
            />
          </div>
        )}
        {mode === 'cosmos' && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#0c1220]/60 px-3 py-1.5 text-xs text-mist/70">
              <input
                type="checkbox"
                checked={includePending}
                onChange={(e) => setIncludePending(e.target.checked)}
                className="accent-amber"
              />
              显示待补充
            </label>
            {category && (
              <button
                type="button"
                className="rounded-xl border border-teal/30 bg-teal/10 px-3 py-1.5 text-xs text-teal"
                onClick={() => setCategory(null)}
              >
                清除聚焦 · {category}
              </button>
            )}
            <span className="text-xs text-mist/45">{filtered.length} 颗可见星辰</span>
          </div>
        )}

        <div
          className={
            mode === 'gacha'
              ? 'min-h-[520px] lg:h-[min(72vh,820px)]'
              : 'h-[min(68vh,780px)] min-h-[360px] sm:min-h-[420px]'
          }
        >
          <AnimatePresence mode="wait">
            {mode === 'cosmos' && (
              <motion.div
                key="cosmos"
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.25 }}
                className="h-full"
              >
                <CosmosMap
                  items={filtered}
                  highlightCategory={category}
                  onSelect={(item) => {
                    setSelected(item)
                    sound.pop()
                  }}
                  onCategoryFocus={(c) => {
                    setCategory(c)
                    sound.click()
                  }}
                />
              </motion.div>
            )}
            {mode === 'gallery' && (
              <motion.div
                key="gallery"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="h-full"
              >
                <Gallery
                  items={filtered}
                  picked={pickSet}
                  onSelect={(item) => {
                    setSelected(item)
                    sound.pop()
                  }}
                  onTogglePick={(id) => {
                    picks.toggle(id)
                    sound.click()
                  }}
                  onTagClick={onTagClick}
                />
              </motion.div>
            )}
            {mode === 'gacha' && (
              <motion.div
                key="gacha"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="h-full"
              >
                <Gacha
                  pool={gachaPool}
                  picked={pickSet}
                  drawTrigger={gachaNonce}
                  onSelect={(item) => {
                    setSelected(item)
                    sound.pop()
                  }}
                  onTogglePick={(id) => {
                    picks.toggle(id)
                    sound.click()
                  }}
                  onDrawSound={sound.gacha}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-white/5 pt-6 text-xs text-mist/40 md:flex-row md:items-center">
          <p>
            数据来自 Notion 公开书签整理 · {data.meta.total} 条 · 生成于{' '}
            {new Date(data.meta.generatedAt).toLocaleString('zh-CN')}
          </p>
          <p className="font-mono">
            M 切模式 · / 搜索 · 1-9 分类 · Space/G 盲盒 · ? 快捷键
          </p>
        </footer>
      </main>

      <Inspector
        item={selected}
        all={all}
        picked={selected ? pickSet.has(selected.id) : false}
        onClose={() => setSelected(null)}
        onTogglePick={() => {
          if (selected) {
            picks.toggle(selected.id)
            sound.click()
          }
        }}
        onTagClick={onTagClick}
        onOpenRelated={(item) => {
          setSelected(item)
          sound.pop()
        }}
      />

      <PickList
        open={picksOpen}
        items={pickItems}
        onClose={() => setPicksOpen(false)}
        onRemove={(id) => {
          picks.remove(id)
          sound.click()
        }}
        onClear={() => {
          picks.clear()
          sound.click()
        }}
        onSelect={(item) => {
          setSelected(item)
          setPicksOpen(false)
        }}
      />

      <AnimatePresence>
        {showShortcuts && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowShortcuts(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass w-full max-w-md rounded-3xl p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-display text-lg font-bold text-white">
                键盘快捷键
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-mist/75">
                <Li k="/" d="聚焦搜索（并切到画廊）" />
                <Li k="M" d="循环切换 星图 / 画廊 / 盲盒" />
                <Li k="1–9" d="跳转到对应分类星团" />
                <Li k="Space / G" d="进入盲盒并抽取" />
                <Li k="Esc" d="关闭弹层" />
                <Li k="?" d="打开/关闭本提示" />
              </ul>
              <button
                type="button"
                className="focus-ring mt-5 w-full rounded-xl border border-white/15 py-2.5 text-sm"
                onClick={() => setShowShortcuts(false)}
              >
                知道了
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Li({ k, d }: { k: string; d: string }) {
  return (
    <li className="flex gap-3">
      <kbd className="w-20 shrink-0 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-center font-mono text-xs text-teal">
        {k}
      </kbd>
      <span>{d}</span>
    </li>
  )
}
