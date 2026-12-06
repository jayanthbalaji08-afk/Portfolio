// Mutable view state read inside the render loop (never triggers React re-renders).
export const view = {
  p: 0, // scroll progress in "station" units, 0..4
  mx: 0, // mouse -1..1
  my: 0,
  focus: -1, // hovered project index
  selected: -1, // opened project index
  skillHover: '',
  paused: false,
  lite: false,
  orbit: false, // 360° free-look mode
}

// 360° orbit targets (yaw/pitch offsets in radians, zoom multiplier)
export const orb = { yaw: 0, pitch: 0, zoom: 1 }

export const STATION_GAP = 16

export function detectLite() {
  const w = window.innerWidth
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  const lowCpu = (navigator.hardwareConcurrency || 8) <= 4
  return w < 820 || (coarse && w < 1100) || lowCpu
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
