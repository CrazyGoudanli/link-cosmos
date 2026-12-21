import { useCallback, useState } from 'react'
import {
  isMuted,
  loadMutePref,
  playClick,
  playGacha,
  playPop,
  playWhoosh,
  setMuted,
} from '../lib/audio'

export function useSound() {
  const [muted, setMutedState] = useState(() => loadMutePref())

  const toggleMute = useCallback(() => {
    const next = !isMuted()
    setMuted(next)
    setMutedState(next)
    if (!next) playClick()
  }, [])

  return {
    muted,
    toggleMute,
    click: playClick,
    whoosh: playWhoosh,
    gacha: playGacha,
    pop: playPop,
  }
}
