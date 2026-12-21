import { AnimatePresence, motion } from 'framer-motion'
import { themeByCategory, PLATFORM_COLORS } from '../lib/categories'
import type { Bookmark } from '../types'

interface Props {
  items: Bookmark[]
  picked: Set<string>
  onSelect: (item: Bookmark) => void
  onTogglePick: (id: string) => void
  onTagClick: (tag: string) => void
}

export function Gallery({
  items,
  picked,
  onSelect,
  onTogglePick,
  onTagClick,
}: Props) {
  if (!items.length) {
    return (
      <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-white/15 text-mist/60">
        这片星域暂时空空如也 —— 试试换个筛选？
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto scrollbar-thin pr-1">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {items.map((item, i) => {
            const theme = themeByCategory[item.category]
            const isPick = picked.has(item.id)
            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28, delay: Math.min(i * 0.015, 0.2) }}
                className="star-card group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0c1220]/75 p-4"
                style={{
                  boxShadow: `inset 3px 0 0 ${theme?.color ?? '#2EE6C7'}`,
                }}
              >
                <button
                  type="button"
                  className="absolute inset-0 z-0 focus-ring rounded-2xl"
                  aria-label={`查看 ${item.title}`}
                  onClick={() => onSelect(item)}
                />
                <div className="relative z-10 pointer-events-none">
                  <div className="mb-2 flex items-center gap-2 text-[11px]">
                    <span
                      className="rounded-md px-2 py-0.5 font-medium"
                      style={{
                        background: `${theme?.color ?? '#2EE6C7'}22`,
                        color: theme?.color ?? '#2EE6C7',
                      }}
                    >
                      {theme?.short ?? item.category}
                    </span>
                    <span
                      className="rounded-md px-2 py-0.5"
                      style={{
                        background: 'rgba(255,255,255,0.06)',
                        color: PLATFORM_COLORS[item.platform] ?? '#C8D4E8',
                      }}
                    >
                      {item.platform}
                    </span>
                    {item.status === '待补充' && (
                      <span className="rounded-md bg-amber/15 px-2 py-0.5 text-amber">
                        待补充
                      </span>
                    )}
                  </div>
                  <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-mist/65">
                    {item.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 4).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className="pointer-events-auto rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-mist/70 hover:border-teal/40 hover:text-teal"
                        onClick={(e) => {
                          e.stopPropagation()
                          onTagClick(tag)
                        }}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className={`absolute right-3 top-3 z-20 rounded-full border px-2.5 py-1 text-[11px] transition ${
                    isPick
                      ? 'border-amber/50 bg-amber/20 text-amber'
                      : 'border-white/10 bg-black/30 text-mist/70 hover:border-teal/40 hover:text-teal'
                  }`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onTogglePick(item.id)
                  }}
                >
                  {isPick ? '已精选' : '+ 精选'}
                </button>
              </motion.article>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
