export type BookmarkStatus = '已整理' | '待补充'

export interface Bookmark {
  id: string
  title: string
  url: string
  category: string
  platform: string
  tags: string[]
  summary: string
  status: BookmarkStatus
  createdAt: string
}

export interface BookmarkMeta {
  title: string
  total: number
  excludedSensitiveCount: number
  categories: { name: string; count: number }[]
  platforms: { name: string; count: number }[]
  generatedAt: string
}

export interface BookmarkDataset {
  meta: BookmarkMeta
  items: Bookmark[]
}

export type ViewMode = 'cosmos' | 'gallery' | 'gacha'

export interface CategoryTheme {
  name: string
  short: string
  color: string
  glow: string
  accent: string
  orbit: number
  angle: number
}
