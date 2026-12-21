import { useCallback, useEffect, useState } from 'react'
import { loadPicks, savePicks } from '../lib/storage'

export function usePickList() {
  const [picks, setPicks] = useState<string[]>(() => loadPicks())

  useEffect(() => {
    savePicks(picks)
  }, [picks])

  const toggle = useCallback((id: string) => {
    setPicks((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }, [])

  const add = useCallback((id: string) => {
    setPicks((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }, [])

  const remove = useCallback((id: string) => {
    setPicks((prev) => prev.filter((x) => x !== id))
  }, [])

  const clear = useCallback(() => setPicks([]), [])

  const has = useCallback((id: string) => picks.includes(id), [picks])

  return { picks, toggle, add, remove, clear, has }
}
