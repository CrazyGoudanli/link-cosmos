import type { RefObject } from 'react'
import { CATEGORY_THEMES, PLATFORM_COLORS } from '../lib/categories'
import type { SortKey } from '../lib/search'

interface Props {
  query: string
  onQuery: (v: string) => void
  category: string | null
  onCategory: (v: string | null) => void
  platform: string | null
  onPlatform: (v: string | null) => void
  tag: string | null
  onTag: (v: string | null) => void
  tags: { name: string; count: number }[]
  platforms: { name: string; count: number }[]
  categoryCounts: Record<string, number>
  sort: SortKey
  onSort: (v: SortKey) => void
  includePending: boolean
  onIncludePending: (v: boolean) => void
  pendingCount: number
  resultCount: number
  searchRef: RefObject<HTMLInputElement | null>
}

export function FilterBar({
  query,
  onQuery,
  category,
  onCategory,
  platform,
  onPlatform,
  tag,
  onTag,
  tags,
  platforms,
  categoryCounts,
  sort,
  onSort,
  includePending,
  onIncludePending,
  pendingCount,
  resultCount,
  searchRef,
}: Props) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-teal/70">
            /
          </span>
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="搜索标题、摘要、标签…（中英模糊）"
            className="focus-ring w-full rounded-xl border border-white/10 bg-[#0c1220]/80 py-2.5 pl-8 pr-3 text-sm text-white placeholder:text-mist/40"
          />
        </div>
        <select
          className="focus-ring rounded-xl border border-white/10 bg-[#0c1220]/80 px-3 py-2.5 text-sm"
          value={sort}
          onChange={(e) => onSort(e.target.value as SortKey)}
        >
          <option value="newest">最新优先</option>
          <option value="oldest">最早优先</option>
          <option value="title">按标题</option>
          <option value="category">按分类</option>
        </select>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#0c1220]/60 px-3 py-2 text-xs text-mist/70">
          <input
            type="checkbox"
            checked={includePending}
            onChange={(e) => onIncludePending(e.target.checked)}
            className="accent-amber"
          />
          显示待补充 ({pendingCount})
        </label>
        <div className="text-xs text-mist/50">{resultCount} 条</div>
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
        <Pill
          active={!category}
          onClick={() => onCategory(null)}
          label="全部分类"
        />
        {CATEGORY_THEMES.map((c, i) => (
          <Pill
            key={c.name}
            active={category === c.name}
            onClick={() => onCategory(category === c.name ? null : c.name)}
            label={`${i + 1} ${c.short} ${categoryCounts[c.name] ?? 0}`}
            color={c.color}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Pill
          active={!platform}
          onClick={() => onPlatform(null)}
          label="全部平台"
        />
        {platforms.map((p) => (
          <Pill
            key={p.name}
            active={platform === p.name}
            onClick={() => onPlatform(platform === p.name ? null : p.name)}
            label={`${p.name} ${p.count}`}
            color={PLATFORM_COLORS[p.name]}
          />
        ))}
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.slice(0, 24).map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => onTag(tag === t.name ? null : t.name)}
              className={`rounded-md border px-2 py-0.5 text-[11px] transition ${
                tag === t.name
                  ? 'border-teal/50 bg-teal/15 text-teal'
                  : 'border-white/10 text-mist/55 hover:border-white/25 hover:text-mist/80'
              }`}
            >
              #{t.name}
              <span className="ml-1 opacity-50">{t.count}</span>
            </button>
          ))}
          {tag && (
            <button
              type="button"
              className="text-[11px] text-coral/80"
              onClick={() => onTag(null)}
            >
              清除标签
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function Pill({
  active,
  onClick,
  label,
  color,
}: {
  active: boolean
  onClick: () => void
  label: string
  color?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1 text-xs transition ${
        active
          ? 'border-transparent text-[#061018]'
          : 'border-white/10 text-mist/70 hover:border-white/25'
      }`}
      style={
        active
          ? {
              background: color ?? '#2EE6C7',
              boxShadow: `0 0 18px ${color ?? '#2EE6C7'}44`,
            }
          : undefined
      }
    >
      {label}
    </button>
  )
}
