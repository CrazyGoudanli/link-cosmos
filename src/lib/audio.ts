/** Tiny Web Audio UI blips — silent until unlocked / unmuted. */

let ctx: AudioContext | null = null
let muted = true

export function isMuted(): boolean {
  return muted
}

export function setMuted(v: boolean): void {
  muted = v
  try {
    localStorage.setItem('link-cosmos:muted', v ? '1' : '0')
  } catch {
    /* ignore */
  }
}

export function loadMutePref(): boolean {
  try {
    const v = localStorage.getItem('link-cosmos:muted')
    if (v === null) return true
    muted = v === '1'
    return muted
  } catch {
    return true
  }
}

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gain = 0.04,
): void {
  if (muted) return
  const c = ensureCtx()
  if (!c) return
  const now = c.currentTime
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  g.gain.setValueAtTime(0.0001, now)
  g.gain.exponentialRampToValueAtTime(gain, now + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(g)
  g.connect(c.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function playClick(): void {
  tone(520, 0.08, 'triangle', 0.03)
}

export function playWhoosh(): void {
  tone(180, 0.18, 'sawtooth', 0.02)
  setTimeout(() => tone(320, 0.12, 'sine', 0.025), 40)
}

export function playGacha(): void {
  const notes = [392, 494, 587, 784]
  notes.forEach((f, i) => {
    setTimeout(() => tone(f, 0.12, 'square', 0.035), i * 70)
  })
}

export function playPop(): void {
  tone(660, 0.1, 'sine', 0.04)
}
