import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { themeByCategory } from '../lib/categories'
import { picksToMarkdown, picksToPlain } from '../lib/storage'
import type { Bookmark } from '../types'

interface Props {
  open: boolean
  items: Bookmark[]
  onClose: () => void
  onRemove: (id: string) => void
  onClear: () => void
  onSelect: (item: Bookmark) => void
}

export function PickList({
  open,
  items,
  onClose,
  onRemove,
  onClear,
  onSelect,
}: Props) {
  const [copied, setCopied] = useState<'md' | 'plain' | null>(null)

  const copy = async (kind: 'md' | 'plain') => {
    const text =
      kind === 'md' ? picksToMarkdown(items) : picksToPlain(items)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(kind)
      setTimeout(() => setCopied(null), 1600)
    } catch {
      /* ignore */
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="关闭精选"
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-h-[78vh] w-full max-w-3xl overflow-hidden rounded-t-3xl border border-white/10 bg-[#0a101c]/96 shadow-2xl backdrop-blur-xl md:bottom-4 md:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-amber/80">
                  我的精选清单
                </p>
                <h2 className="font-display text-lg font-bold text-white">
                  {items.length} 枚带走的灵感
                </h2>
              </div>
              <button
                type="button"
                className="focus-ring rounded-lg border border-white/10 px-2.5 py-1 text-sm"
                onClick={onClose}
              >
                关闭
              </button>
            </div>

            <div className="max-h-[46vh] overflow-y-auto scrollbar-thin px-5 py-3">
              {!items.length && (
                <p className="py-10 text-center text-sm text-mist/50">
                  还没有精选。在星图或画廊里点「+ 精选」吧。
                </p>
              )}
              <ul className="space-y-2">
                {items.map((item) => {
                  const theme = themeByCategory[item.category]
                  return (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                    >
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        onClick={() => onSelect(item)}
                      >
                        <div className="line-clamp-1 text-sm font-medium text-white">
                          {item.title}
                        </div>
                        <div
                          className="mt-0.5 text-[11px]"
                          style={{ color: theme?.color }}
                        >
                          {item.category}
                        </div>
                      </button>
                      <button
                        type="button"
                        className="focus-ring shrink-0 rounded-lg border border-white/10 px-2 py-1 text-[11px] text-mist/60 hover:text-coral"
                        onClick={() => onRemove(item.id)}
                      >
                        移除
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-white/10 p-4">
              <button
                type="button"
                disabled={!items.length}
                className="focus-ring rounded-xl border border-teal/30 bg-teal/10 px-3 py-2 text-sm text-teal disabled:opacity-40"
                onClick={() => void copy('md')}
              >
                {copied === 'md' ? '已复制 Markdown' : '复制 Markdown'}
              </button>
              <button
                type="button"
                disabled={!items.length}
                className="focus-ring rounded-xl border border-white/15 px-3 py-2 text-sm disabled:opacity-40"
                onClick={() => void copy('plain')}
              >
                {copied === 'plain' ? '已复制链接' : '复制纯链接'}
              </button>
              <button
                type="button"
                disabled={!items.length}
                className="focus-ring ml-auto rounded-xl border border-coral/30 px-3 py-2 text-sm text-coral/90 disabled:opacity-40"
                onClick={onClear}
              >
                清空
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
