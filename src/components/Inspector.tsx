import { AnimatePresence, motion } from 'framer-motion'
import { PLATFORM_COLORS, themeByCategory } from '../lib/categories'
import { relatedItems } from '../lib/search'
import type { Bookmark } from '../types'

interface Props {
  item: Bookmark | null
  all: Bookmark[]
  picked: boolean
  onClose: () => void
  onTogglePick: () => void
  onTagClick: (tag: string) => void
  onOpenRelated: (item: Bookmark) => void
}

export function Inspector({
  item,
  all,
  picked,
  onClose,
  onTogglePick,
  onTagClick,
  onOpenRelated,
}: Props) {
  const related = item ? relatedItems(item, all, 5) : []
  const theme = item ? themeByCategory[item.category] : null

  return (
    <AnimatePresence>
      {item && (
        <>
          <motion.button
            type="button"
            aria-label="关闭"
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={item.title}
            initial={{ x: '100%', opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.6 }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/10 bg-[#0a101c]/96 shadow-2xl backdrop-blur-xl"
          >
            <div
              className="h-1.5 w-full"
              style={{
                background: `linear-gradient(90deg, ${theme?.color ?? '#2EE6C7'}, transparent)`,
              }}
            />
            <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-mist/50">
                  星辰档案
                </p>
                <h2 className="mt-1 font-display text-xl font-bold leading-snug text-white">
                  {item.title}
                </h2>
              </div>
              <button
                type="button"
                className="focus-ring rounded-lg border border-white/10 px-2.5 py-1 text-sm text-mist/70 hover:text-white"
                onClick={onClose}
              >
                Esc
              </button>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4">
              <div className="flex flex-wrap gap-2 text-xs">
                <span
                  className="rounded-lg px-2.5 py-1 font-medium"
                  style={{
                    background: `${theme?.color ?? '#2EE6C7'}22`,
                    color: theme?.color ?? '#2EE6C7',
                  }}
                >
                  {item.category}
                </span>
                <span
                  className="rounded-lg bg-white/5 px-2.5 py-1"
                  style={{ color: PLATFORM_COLORS[item.platform] ?? '#C8D4E8' }}
                >
                  {item.platform}
                </span>
                <span
                  className={`rounded-lg px-2.5 py-1 ${
                    item.status === '已整理'
                      ? 'bg-teal/15 text-teal'
                      : 'bg-amber/15 text-amber'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-mist/80">
                {item.summary}
              </p>

              <div className="mt-5">
                <p className="mb-2 text-xs text-mist/50">标签</p>
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="focus-ring rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-mist/80 hover:border-teal/40 hover:text-teal"
                      onClick={() => onTagClick(tag)}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>

              {related.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-xs text-mist/50">相关推荐</p>
                  <ul className="space-y-2">
                    {related.map((r) => (
                      <li key={r.id}>
                        <button
                          type="button"
                          className="focus-ring w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left hover:border-teal/30"
                          onClick={() => onOpenRelated(r)}
                        >
                          <div className="line-clamp-1 text-sm text-white">
                            {r.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-mist/50">
                            {r.category}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex gap-2 border-t border-white/10 p-4">
              <button
                type="button"
                className={`focus-ring flex-1 rounded-xl border px-3 py-3 text-sm font-medium ${
                  picked
                    ? 'border-amber/40 bg-amber/15 text-amber'
                    : 'border-white/15 text-white hover:border-amber/40'
                }`}
                onClick={onTogglePick}
              >
                {picked ? '已在精选清单' : '加入精选'}
              </button>
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="focus-ring flex-1 rounded-xl bg-gradient-to-r from-teal to-sky px-3 py-3 text-center text-sm font-bold text-[#061018]"
              >
                访问原链接 ↗
              </a>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
