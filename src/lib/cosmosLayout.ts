import { CATEGORY_THEMES, categoryIndex } from './categories'
import type { Bookmark } from '../types'

export interface StarNode {
  id: string
  item: Bookmark
  x: number
  y: number
  r: number
  category: string
  color: string
}

export interface ClusterNode {
  name: string
  short: string
  x: number
  y: number
  color: string
  glow: string
  count: number
  radius: number
}

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function seeded(n: number): () => number {
  let s = n || 1
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 0xffffffff
  }
}

const WORLD = 2400

export function worldSize(): number {
  return WORLD
}

export function buildCosmos(items: Bookmark[]): {
  stars: StarNode[]
  clusters: ClusterNode[]
  links: [number, number][]
} {
  const cx = WORLD / 2
  const cy = WORLD / 2
  const baseOrbit = 620

  const byCat = new Map<string, Bookmark[]>()
  for (const it of items) {
    const list = byCat.get(it.category) ?? []
    list.push(it)
    byCat.set(it.category, list)
  }

  const clusters: ClusterNode[] = CATEGORY_THEMES.map((t) => {
    const rad = ((t.angle * Math.PI) / 180)
    const x = cx + Math.cos(rad) * baseOrbit * t.orbit
    const y = cy + Math.sin(rad) * baseOrbit * t.orbit
    const count = byCat.get(t.name)?.length ?? 0
    return {
      name: t.name,
      short: t.short,
      x,
      y,
      color: t.color,
      glow: t.glow,
      count,
      radius: 70 + Math.sqrt(count) * 10,
    }
  })

  const clusterMap = Object.fromEntries(clusters.map((c) => [c.name, c]))
  const stars: StarNode[] = []

  for (const [cat, list] of byCat) {
    const cluster = clusterMap[cat]
    if (!cluster) continue
    const theme = CATEGORY_THEMES[categoryIndex(cat)]
    list.forEach((item, i) => {
      const rnd = seeded(hash(item.id))
      const angle = (i / list.length) * Math.PI * 2 + rnd() * 0.4
      const dist =
        cluster.radius * 0.35 + rnd() * cluster.radius * 0.95 + (hash(item.id) % 40)
      const jitter = (rnd() - 0.5) * 28
      stars.push({
        id: item.id,
        item,
        x: cluster.x + Math.cos(angle) * dist + jitter,
        y: cluster.y + Math.sin(angle) * dist + (rnd() - 0.5) * 28,
        r: item.status === '已整理' ? 3.2 + rnd() * 2.4 : 2.4 + rnd() * 1.6,
        category: cat,
        color: theme.color,
      })
    })
  }

  // Sparse constellation links for shared tags (cap for performance)
  const indexById = new Map(stars.map((s, i) => [s.id, i]))
  const links: [number, number][] = []
  const tagBuckets = new Map<string, string[]>()
  for (const s of stars) {
    for (const tag of s.item.tags) {
      const bucket = tagBuckets.get(tag) ?? []
      if (bucket.length < 8) bucket.push(s.id)
      tagBuckets.set(tag, bucket)
    }
  }
  let linkBudget = 180
  for (const ids of tagBuckets.values()) {
    if (ids.length < 2) continue
    for (let i = 0; i < ids.length - 1 && linkBudget > 0; i++) {
      const a = indexById.get(ids[i])
      const b = indexById.get(ids[i + 1])
      if (a == null || b == null) continue
      // Prefer same-category soft links
      if (stars[a].category !== stars[b].category && Math.random() > 0.35)
        continue
      links.push([a, b])
      linkBudget--
    }
  }

  return { stars, clusters, links }
}
