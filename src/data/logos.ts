import {
  siStmicroelectronics, siEspressif, siArduino, siC, siCplusplus, siPython, siKicad, siEasyeda, siRos, siAutodesk,
} from 'simple-icons'
import { canvasTex } from '../lib/textures'

export type Logo = { kind: 'fill' | 'stroke'; d: string; color: string }

const si = (i: { path: string }, color: string): Logo => ({ kind: 'fill', d: i.path, color })
const line = (d: string, color: string): Logo => ({ kind: 'stroke', d, color })

const LOGOS: Record<string, Logo> = {
  STM32: si(siStmicroelectronics, '#3cb4e6'),
  ESP32: si(siEspressif, '#ef4b3f'),
  Arduino: si(siArduino, '#00a7b0'),
  C: si(siC, '#a8b9cc'),
  'C++': si(siCplusplus, '#5a9bd5'),
  Python: si(siPython, '#ffd43b'),
  KiCad: si(siKicad, '#6f8bf0'),
  EasyEDA: si(siEasyeda, '#5ac8e6'),
  'ROS 2': si(siRos, '#8fb3d9'),
  'Fusion 360': si(siAutodesk, '#f2f5f9'),
  Gazebo: line('M3 16l9-5 9 5-9 5z M12 11V4 M9 6l3-2 3 2', '#f5a04a'),
  '3D CAD': line('M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10', '#5ac8e6'),
  'PCB Layout': line('M3 5h18v14H3z M7 9h4v4H7z M13 9h4 M13 13h4 M7 16h10', '#4fd1a5'),
  'Circuit Design': line('M2 12h5l2-5 4 10 2-5h7', '#e8a95b'),
}

export const logoFor = (name: string): Logo => LOGOS[name] ?? line('M4 4h16v16H4z', '#5ac8e6')

/** Texture for a 3D skill tile: logo on the left, name + group on the right. */
export function skillTexture(name: string, group: string) {
  const lg = logoFor(name)
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#0c1422'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = lg.color
    c.globalAlpha = 0.45
    c.lineWidth = 3
    c.strokeRect(5, 5, w - 10, h - 10)
    c.globalAlpha = 1
    c.save()
    const s = 7.2
    c.translate(26, h / 2 - 12 * s)
    c.scale(s, s)
    const p = new Path2D(lg.d)
    if (lg.kind === 'fill') { c.fillStyle = lg.color; c.fill(p) }
    else { c.strokeStyle = lg.color; c.lineWidth = 1.6; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p) }
    c.restore()
    c.textAlign = 'left'
    c.textBaseline = 'middle'
    c.fillStyle = '#e6eef8'
    c.font = `600 ${name.length > 9 ? 50 : 62}px Inter, sans-serif`
    c.fillText(name, 215, h * 0.42, 285)
    c.fillStyle = lg.color
    c.font = '500 27px "JetBrains Mono", monospace'
    c.fillText(group, 215, h * 0.68, 285)
  }).tex
}
