import * as THREE from 'three'

export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  draw(ctx, w, h)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return { tex, canvas, ctx }
}

export function labelTexture(text: string, sub = '', w = 256, h = 128, accent = '#5ac8e6') {
  return canvasTex(w, h, (c) => {
    c.fillStyle = '#0c1422'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = accent
    c.globalAlpha = 0.5
    c.lineWidth = 2
    c.strokeRect(3, 3, w - 6, h - 6)
    c.globalAlpha = 1
    c.fillStyle = '#e6eef8'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `600 ${sub ? h * 0.3 : h * 0.34}px Inter, sans-serif`
    c.fillText(text, w / 2, sub ? h * 0.42 : h / 2)
    if (sub) {
      c.fillStyle = accent
      c.font = `400 ${h * 0.14}px "JetBrains Mono", monospace`
      c.fillText(sub, w / 2, h * 0.72)
    }
  }).tex
}

/** Dark PCB surface with traces. Returns colour map + emissive map (traces only). */
export function pcbTextures(seed: number, w = 512, h = 512, trace = '#5ac8e6') {
  const r = rng(seed)
  const paint = (emissive: boolean) =>
    canvasTex(w, h, (c) => {
      c.fillStyle = emissive ? '#000' : '#0f3d34'
      c.fillRect(0, 0, w, h)
      c.lineCap = 'round'
      c.lineJoin = 'round'
      const nets = 26
      for (let i = 0; i < nets; i++) {
        let x = Math.floor(r() * 24) * (w / 24)
        let y = Math.floor(r() * 24) * (h / 24)
        c.beginPath()
        c.moveTo(x, y)
        const segs = 3 + Math.floor(r() * 4)
        for (let s = 0; s < segs; s++) {
          const len = (1 + Math.floor(r() * 5)) * (w / 24)
          const d = Math.floor(r() * 8)
          const dx = [1, 1, 0, -1, -1, -1, 0, 1][d]
          const dy = [0, 1, 1, 1, 0, -1, -1, -1][d]
          x = Math.max(8, Math.min(w - 8, x + dx * len))
          y = Math.max(8, Math.min(h - 8, y + dy * len))
          c.lineTo(x, y)
        }
        c.strokeStyle = emissive ? trace : '#c9a24b'
        c.lineWidth = emissive ? 3 : 4
        c.globalAlpha = emissive ? 0.9 : 0.55
        c.stroke()
        c.globalAlpha = 1
        c.fillStyle = emissive ? trace : '#d8b45c'
        c.beginPath()
        c.arc(x, y, 5, 0, 7)
        c.fill()
      }
    }).tex
  return { map: paint(false), emissive: paint(true) }
}

export function pegboardTexture() {
  const t = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#18202d'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#0a0e15'
    for (let x = 8; x < w; x += 16) for (let y = 8; y < h; y += 16) {
      c.beginPath()
      c.arc(x, y, 2.4, 0, 7)
      c.fill()
    }
  }).tex
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(24, 5)
  return t
}

export function schematicTexture(w = 512, h = 320) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = '#0b1220'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = 'rgba(90,200,230,.12)'
    c.lineWidth = 1
    for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke() }
    for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke() }
    c.strokeStyle = '#5ac8e6'
    c.lineWidth = 2
    const r = rng(7)
    for (let i = 0; i < 9; i++) {
      const x = 32 + r() * (w - 140), y = 32 + r() * (h - 90)
      c.strokeRect(x, y, 50 + r() * 50, 26 + r() * 30)
      c.beginPath(); c.moveTo(x + 100, y + 14); c.lineTo(x + 140, y + 14); c.lineTo(x + 140, y + 60); c.stroke()
    }
  }).tex
}

/** PCB-editor style screen for the desktop monitor. */
export function editorScreenTexture() {
  return canvasTex(512, 320, (c, w, h) => {
    c.fillStyle = '#10151f'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#1a2231'
    c.fillRect(0, 0, w, 18)
    c.fillRect(0, 18, 46, h)
    c.fillRect(w - 90, 18, 90, h)
    c.fillStyle = '#5ac8e6'
    for (let i = 0; i < 6; i++) c.fillRect(8, 30 + i * 22, 28, 12)
    c.fillStyle = '#2b3a52'
    for (let i = 0; i < 9; i++) c.fillRect(w - 82, 30 + i * 18, 70, 8)
    // board
    c.fillStyle = '#0d3a2f'
    c.fillRect(70, 40, 340, 240)
    c.strokeStyle = '#d8b45c'
    c.strokeRect(70, 40, 340, 240)
    const r = rng(11)
    for (let i = 0; i < 40; i++) {
      c.strokeStyle = r() > 0.5 ? '#e0584e' : '#4aa3e6'
      c.lineWidth = 2
      let x = 80 + r() * 320, y = 50 + r() * 220
      c.beginPath(); c.moveTo(x, y)
      for (let s = 0; s < 3; s++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 60; c.lineTo(Math.max(76, Math.min(404, x)), Math.max(46, Math.min(274, y))) }
      c.stroke()
    }
    c.fillStyle = '#c9ced8'
    for (let i = 0; i < 14; i++) c.fillRect(90 + r() * 290, 60 + r() * 200, 14 + r() * 16, 8 + r() * 10)
    c.fillStyle = '#1a1f2b'
    c.fillRect(190, 120, 70, 70)
  }).tex
}
