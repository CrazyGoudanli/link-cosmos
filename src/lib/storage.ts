const KEY = 'link-cosmos:picks'

export function loadPicks(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x): x is string => typeof x === 'string')
  } catch {
    return []
  }
}

export function savePicks(ids: string[]): void {
  localStorage.setItem(KEY, JSON.stringify(ids))
}

export function picksToMarkdown(
  items: { title: string; url: string; category: string; summary: string }[],
): string {
  if (!items.length) return ''
  const lines = [
    '# 我的精选清单 · Link Cosmos',
    '',
    ...items.map(
      (it, i) =>
        `${i + 1}. **[${it.title}](${it.url})** · ${it.category}\n   ${it.summary}`,
    ),
    '',
  ]
  return lines.join('\n')
}

export function picksToPlain(
  items: { title: string; url: string }[],
): string {
  return items.map((it) => `${it.title}\n${it.url}`).join('\n\n')
}
