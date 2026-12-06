import { useEffect, useRef } from 'react'
import { rng } from '../lib/textures'

/** Subtle animated circuit-board background (2D canvas, pauses when off-screen). */
export default function CircuitBG() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    let raf = 0, visible = true, w = 0, h = 0
    type Seg = { pts: [number, number][]; len: number }
    let segs: Seg[] = []
    const build = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5)
      w = cv.clientWidth; h = cv.clientHeight
      cv.width = w * dpr; cv.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const r = rng(5), cell = 48
      segs = []
      for (let i = 0; i < Math.floor((w * h) / 26000); i++) {
        let x = Math.floor((r() * w) / cell) * cell, y = Math.floor((r() * h) / cell) * cell
        const pts: [number, number][] = [[x, y]]
        let len = 0
        for (let s = 0; s < 3 + Math.floor(r() * 3); s++) {
          const d = Math.floor(r() * 8), dx = [1, 1, 0, -1, -1, -1, 0, 1][d], dy = [0, 1, 1, 1, 0, -1, -1, -1][d]
          const l = cell * (1 + Math.floor(r() * 3))
          x += dx * l; y += dy * l; len += l * (dx && dy ? 1.41 : 1)
          pts.push([x, y])
        }
        segs.push({ pts, len })
      }
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0 })
    io.observe(cv)
    build()
    window.addEventListener('resize', build)
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw)
      if (!visible) return
      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = 1.2
      segs.forEach((s, k) => {
        ctx.strokeStyle = 'rgba(90,200,230,0.13)'
        ctx.beginPath(); s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke()
        ctx.fillStyle = 'rgba(90,200,230,0.25)'
        ctx.beginPath(); ctx.arc(s.pts[0][0], s.pts[0][1], 2.2, 0, 7); ctx.fill()
        // travelling pulse
        let d = ((t / 1000) * 70 + k * 53) % (s.len + 120)
        for (let i = 1; i < s.pts.length; i++) {
          const [ax, ay] = s.pts[i - 1], [bx, by] = s.pts[i]
          const l = Math.hypot(bx - ax, by - ay)
          if (d <= l) { const u = d / l; ctx.fillStyle = 'rgba(138,219,240,0.85)'; ctx.beginPath(); ctx.arc(ax + (bx - ax) * u, ay + (by - ay) * u, 1.8, 0, 7); ctx.fill(); break }
          d -= l
        }
      })
    }
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(draw)
    else draw(0)
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', build) }
  }, [])
  return <canvas ref={ref} className="h-full w-full" aria-hidden />
}
