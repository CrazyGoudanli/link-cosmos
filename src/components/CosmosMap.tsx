import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { buildCosmos, worldSize, type StarNode } from '../lib/cosmosLayout'
import type { Bookmark } from '../types'

interface Props {
  items: Bookmark[]
  highlightCategory: string | null
  onSelect: (item: Bookmark) => void
  onCategoryFocus: (category: string | null) => void
}

interface Camera {
  x: number
  y: number
  scale: number
}

interface Tooltip {
  star: StarNode
  sx: number
  sy: number
}

export function CosmosMap({
  items,
  highlightCategory,
  onSelect,
  onCategoryFocus,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const cam = useRef<Camera>({ x: 0, y: 0, scale: 0.42 })
  const targetCam = useRef<Camera>({ x: 0, y: 0, scale: 0.42 })
  const dragging = useRef(false)
  const dragMoved = useRef(false)
  const lastPtr = useRef({ x: 0, y: 0 })
  const hoverId = useRef<string | null>(null)
  const raf = useRef(0)
  const [tooltip, setTooltip] = useState<Tooltip | null>(null)
  const [ready, setReady] = useState(false)

  const { stars, clusters, links } = useMemo(() => buildCosmos(items), [items])
  const world = worldSize()

  const fitHome = useCallback(() => {
    const el = wrapRef.current
    if (!el) return
    const { width, height } = el.getBoundingClientRect()
    const scale = Math.min(width, height) / world * 0.92
    const x = width / 2 - (world / 2) * scale
    const y = height / 2 - (world / 2) * scale
    cam.current = { x, y, scale }
    targetCam.current = { x, y, scale }
  }, [world])

  useEffect(() => {
    fitHome()
    setReady(true)
    const onResize = () => fitHome()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [fitHome])

  const screenToWorld = (sx: number, sy: number, useTarget = false) => {
    const c = useTarget ? targetCam.current : cam.current
    return { x: (sx - c.x) / c.scale, y: (sy - c.y) / c.scale }
  }

  const findClusterCore = (wx: number, wy: number) => {
    for (const c of clusters) {
      if (Math.hypot(c.x - wx, c.y - wy) < c.radius * 0.42) return c
    }
    return null
  }

  const findStar = (wx: number, wy: number): StarNode | null => {
    let best: StarNode | null = null
    let bestD = Infinity
    const hit = Math.min(10 / cam.current.scale, 22)
    for (const s of stars) {
      if (highlightCategory && s.category !== highlightCategory) continue
      // Keep planet cores clickable for cluster focus
      const home = clusters.find((c) => c.name === s.category)
      if (home && Math.hypot(s.x - home.x, s.y - home.y) < home.radius * 0.4) {
        continue
      }
      const d = Math.hypot(s.x - wx, s.y - wy)
      if (d < Math.max(s.r * 2.8, hit) && d < bestD) {
        best = s
        bestD = d
      }
    }
    return best
  }

  const flyTo = (wx: number, wy: number, scale: number) => {
    const el = wrapRef.current
    if (!el) return
    const { width, height } = el.getBoundingClientRect()
    targetCam.current = {
      scale,
      x: width / 2 - wx * scale,
      y: height / 2 - wy * scale,
    }
  }

  const zoomAt = (sx: number, sy: number, factor: number) => {
    const before = screenToWorld(sx, sy, true)
    const next = Math.min(
      2.4,
      Math.max(0.2, targetCam.current.scale * factor),
    )
    targetCam.current.scale = next
    targetCam.current.x = sx - before.x * next
    targetCam.current.y = sy - before.y * next
  }

  const zoomCenter = (factor: number) => {
    const el = wrapRef.current
    if (!el) return
    const { width, height } = el.getBoundingClientRect()
    zoomAt(width / 2, height / 2, factor)
  }

  useEffect(() => {
    if (!highlightCategory) return
    const c = clusters.find((x) => x.name === highlightCategory)
    if (c) flyTo(c.x, c.y, 0.85)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightCategory])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap || !ready) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let t0 = performance.now()

    const draw = (now: number) => {
      const dt = Math.min(32, now - t0)
      t0 = now
      // ease camera
      const k = 1 - Math.pow(0.001, dt / 16)
      cam.current.x += (targetCam.current.x - cam.current.x) * k
      cam.current.y += (targetCam.current.y - cam.current.y) * k
      cam.current.scale += (targetCam.current.scale - cam.current.scale) * k

      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const { width, height } = wrap.getBoundingClientRect()
      if (
        canvas.width !== Math.floor(width * dpr) ||
        canvas.height !== Math.floor(height * dpr)
      ) {
        canvas.width = Math.floor(width * dpr)
        canvas.height = Math.floor(height * dpr)
        canvas.style.width = `${width}px`
        canvas.style.height = `${height}px`
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // starfield backdrop
      ctx.save()
      ctx.fillStyle = 'rgba(200,212,232,0.35)'
      for (let i = 0; i < 120; i++) {
        const px = ((i * 97) % width) + Math.sin(now / 4000 + i) * 2
        const py = ((i * 53) % height) + Math.cos(now / 5000 + i) * 2
        ctx.globalAlpha = 0.15 + (i % 5) * 0.05
        ctx.fillRect(px, py, 1.2, 1.2)
      }
      ctx.restore()

      const { x: ox, y: oy, scale: sc } = cam.current
      ctx.save()
      ctx.translate(ox, oy)
      ctx.scale(sc, sc)

      // soft nebula discs per cluster
      for (const c of clusters) {
        const dim =
          highlightCategory && highlightCategory !== c.name ? 0.25 : 1
        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.radius * 2.2)
        g.addColorStop(0, c.glow.replace(/[\d.]+\)$/, `${0.22 * dim})`))
        g.addColorStop(0.45, c.glow.replace(/[\d.]+\)$/, `${0.08 * dim})`))
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(c.x, c.y, c.radius * 2.2, 0, Math.PI * 2)
        ctx.fill()

        // orbital ring
        ctx.strokeStyle = c.color
        ctx.globalAlpha = 0.22 * dim
        ctx.lineWidth = 1.5 / sc
        ctx.beginPath()
        ctx.arc(c.x, c.y, c.radius * 1.15, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = 1

        // planet core
        const core = ctx.createRadialGradient(
          c.x - 8,
          c.y - 8,
          2,
          c.x,
          c.y,
          c.radius * 0.42,
        )
        core.addColorStop(0, '#ffffff')
        core.addColorStop(0.35, c.color)
        core.addColorStop(1, 'rgba(5,7,15,0.9)')
        ctx.fillStyle = core
        ctx.globalAlpha = dim
        ctx.beginPath()
        ctx.arc(c.x, c.y, c.radius * 0.38, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
      }

      // constellation links
      ctx.lineWidth = 1 / sc
      for (const [ai, bi] of links) {
        const a = stars[ai]
        const b = stars[bi]
        if (!a || !b) continue
        if (
          highlightCategory &&
          a.category !== highlightCategory &&
          b.category !== highlightCategory
        )
          continue
        ctx.strokeStyle = a.color
        ctx.globalAlpha = 0.12
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      // stars
      for (const s of stars) {
        const dim =
          highlightCategory && s.category !== highlightCategory ? 0.18 : 1
        const isHover = hoverId.current === s.id
        const pulse = 1 + Math.sin(now / 500 + s.x * 0.01) * 0.08
        const r = s.r * (isHover ? 2.2 : pulse)
        ctx.globalAlpha = dim
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2)
        ctx.fill()
        if (isHover || s.item.status === '已整理') {
          ctx.globalAlpha = 0.35 * dim
          ctx.beginPath()
          ctx.arc(s.x, s.y, r * 2.4, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1

      // cluster labels (screen-stable size)
      ctx.restore()
      ctx.save()
      for (const c of clusters) {
        if (highlightCategory && highlightCategory !== c.name) continue
        const sx = ox + c.x * sc
        const sy = oy + c.y * sc - c.radius * 0.55 * sc
        ctx.font = `600 13px Outfit, "Noto Sans SC", sans-serif`
        ctx.textAlign = 'center'
        ctx.fillStyle = 'rgba(5,7,15,0.72)'
        const label = `${c.short} · ${c.count}`
        const tw = ctx.measureText(label).width
        roundRect(ctx, sx - tw / 2 - 10, sy - 14, tw + 20, 24, 12)
        ctx.fill()
        ctx.strokeStyle = c.color
        ctx.globalAlpha = 0.55
        ctx.lineWidth = 1
        roundRect(ctx, sx - tw / 2 - 10, sy - 14, tw + 20, 24, 12)
        ctx.stroke()
        ctx.globalAlpha = 1
        ctx.fillStyle = '#F4F7FF'
        ctx.fillText(label, sx, sy + 4)
      }
      ctx.restore()

      raf.current = requestAnimationFrame(draw)
    }

    raf.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf.current)
  }, [stars, clusters, links, highlightCategory, ready])

  // Non-passive wheel so we can prevent page scroll while zooming the map
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      const sx = e.clientX - rect.left
      const sy = e.clientY - rect.top
      const before = {
        x: (sx - targetCam.current.x) / targetCam.current.scale,
        y: (sy - targetCam.current.y) / targetCam.current.scale,
      }
      const factor = e.deltaY > 0 ? 0.9 : 1.1
      const next = Math.min(
        2.4,
        Math.max(0.2, targetCam.current.scale * factor),
      )
      targetCam.current.scale = next
      targetCam.current.x = sx - before.x * next
      targetCam.current.y = sy - before.y * next
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [ready])

  const onPointerDown = (e: ReactPointerEvent) => {
    dragging.current = true
    dragMoved.current = false
    lastPtr.current = { x: e.clientX, y: e.clientY }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: ReactPointerEvent) => {
    const rect = wrapRef.current!.getBoundingClientRect()
    const sx = e.clientX - rect.left
    const sy = e.clientY - rect.top

    if (dragging.current) {
      const dx = e.clientX - lastPtr.current.x
      const dy = e.clientY - lastPtr.current.y
      if (Math.hypot(dx, dy) > 3) dragMoved.current = true
      lastPtr.current = { x: e.clientX, y: e.clientY }
      cam.current.x += dx
      cam.current.y += dy
      targetCam.current.x += dx
      targetCam.current.y += dy
      setTooltip(null)
      return
    }

    const w = screenToWorld(sx, sy)
    const core = findClusterCore(w.x, w.y)
    const star = core ? null : findStar(w.x, w.y)
    hoverId.current = star?.id ?? null
    if (star) {
      setTooltip({ star, sx, sy })
      wrapRef.current!.style.cursor = 'pointer'
    } else if (core) {
      setTooltip(null)
      wrapRef.current!.style.cursor = 'pointer'
    } else {
      setTooltip(null)
      wrapRef.current!.style.cursor = 'grab'
    }
  }

  const onPointerUp = (e: ReactPointerEvent) => {
    const moved = dragMoved.current
    dragging.current = false
    dragMoved.current = false
    if (moved) return
    const rect = wrapRef.current!.getBoundingClientRect()
    const sx = e.clientX - rect.left
    const sy = e.clientY - rect.top
    const w = screenToWorld(sx, sy)
    const cluster = findClusterCore(w.x, w.y)
    if (cluster) {
      setTooltip(null)
      onCategoryFocus(
        highlightCategory === cluster.name ? null : cluster.name,
      )
      flyTo(cluster.x, cluster.y, 0.9)
      return
    }
    const star = findStar(w.x, w.y)
    if (star) {
      setTooltip(null)
      onSelect(star.item)
    }
  }

  return (
    <div
      ref={wrapRef}
      className="relative h-full w-full touch-none overflow-hidden rounded-2xl border border-white/10 bg-black/20"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        dragging.current = false
        dragMoved.current = false
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      <div className="pointer-events-none absolute left-3 top-3 hidden glass rounded-xl px-3 py-2 text-xs text-mist/80 sm:block md:left-4 md:top-4">
        拖拽漫游 · 滚轮缩放 · 点行星聚焦 · 点星辰查阅
      </div>

      <div className="absolute bottom-3 right-3 flex gap-2 md:bottom-4 md:right-4">
        <button
          type="button"
          className="glass focus-ring rounded-xl px-3 py-2 text-xs hover:border-teal/40"
          onClick={() => {
            onCategoryFocus(null)
            fitHome()
          }}
        >
          重置视角
        </button>
        <button
          type="button"
          className="glass focus-ring rounded-xl px-3 py-2 text-xs hover:border-teal/40"
          onClick={() => zoomCenter(1.25)}
        >
          +
        </button>
        <button
          type="button"
          className="glass focus-ring rounded-xl px-3 py-2 text-xs hover:border-teal/40"
          onClick={() => zoomCenter(0.8)}
        >
          −
        </button>
      </div>

      {tooltip && (
        <div
          className="pointer-events-none absolute z-10 w-64 max-w-[70vw] -translate-x-1/2 rounded-2xl border border-white/15 bg-[#0c1220]/92 p-3 shadow-2xl backdrop-blur-md"
          style={{
            left: Math.min(
              Math.max(tooltip.sx, 140),
              (wrapRef.current?.clientWidth ?? 400) - 140,
            ),
            top: Math.max(12, tooltip.sy - 110),
          }}
        >
          <div
            className="mb-1 text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: tooltip.star.color }}
          >
            {tooltip.star.category}
          </div>
          <div className="line-clamp-2 text-sm font-semibold text-white">
            {tooltip.star.item.title}
          </div>
          <div className="mt-1 line-clamp-2 text-xs text-mist/70">
            {tooltip.star.item.summary}
          </div>
        </div>
      )}
    </div>
  )
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
