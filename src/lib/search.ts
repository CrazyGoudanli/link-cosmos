import type { Bookmark } from '../types'

function normalize(s: string): string {
  return s.toLowerCase().trim()
}

/** Lightweight Chinese/English fuzzy match across title, summary, tags, category, platform. */
export function matchesQuery(item: Bookmark, query: string): boolean {
  const q = normalize(query)
  if (!q) return true
  const hay = normalize(
    [item.title, item.summary, item.category, item.platform, ...item.tags].join(
      ' ',
    ),
  )
  if (hay.includes(q)) return true
  // token AND match
  const tokens = q.split(/\s+/).filter(Boolean)
  return tokens.every((t) => hay.includes(t))
}

export function relatedItems(
  item: Bookmark,
  all: Bookmark[],
  limit = 6,
): Bookmark[] {
  const tagSet = new Set(item.tags)
  return all
    .filter((b) => b.id !== item.id)
    .map((b) => {
      let score = 0
      if (b.category === item.category) score += 3
      for (const t of b.tags) if (tagSet.has(t)) score += 2
      if (b.platform === item.platform) score += 1
      return { b, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.b)
}

export type SortKey = 'newest' | 'oldest' | 'title' | 'category'

export function sortBookmarks(items: Bookmark[], key: SortKey): Bookmark[] {
  const arr = [...items]
  switch (key) {
    case 'newest':
      return arr.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    case 'oldest':
      return arr.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      )
    case 'title':
      return arr.sort((a, b) => a.title.localeCompare(b.title, 'zh'))
    case 'category':
      return arr.sort((a, b) =>
        a.category.localeCompare(b.category, 'zh') ||
        a.title.localeCompare(b.title, 'zh'),
      )
    default:
      return arr
  }
}
