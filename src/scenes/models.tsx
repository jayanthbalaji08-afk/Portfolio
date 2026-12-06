import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { canvasTex, editorScreenTexture, labelTexture, pcbTextures, rng } from '../lib/textures'

type V3 = [number, number, number]
type P = { position?: V3; rotation?: V3; scale?: number | V3 }

// ── shared materials ─────────────────────────────────────────
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o)
export const M = {
  steel: std({ color: '#9aa3ad', metalness: 0.9, roughness: 0.32 }),
  darkSteel: std({ color: '#3b424b', metalness: 0.85, roughness: 0.42 }),
  plastic: std({ color: '#171b22', metalness: 0.1, roughness: 0.55 }),
  grey: std({ color: '#2c333d', metalness: 0.3, roughness: 0.5 }),
  light: std({ color: '#c9d1da', metalness: 0.2, roughness: 0.5 }),
  wood: std({ color: '#4a3a2e', metalness: 0.05, roughness: 0.72 }),
  mat: std({ color: '#12261f', metalness: 0, roughness: 0.9 }),
  pcb: std({ color: '#0d4a3a', metalness: 0.2, roughness: 0.55 }),
  pcbBlue: std({ color: '#12365e', metalness: 0.2, roughness: 0.5 }),
  gold: std({ color: '#d4aa55', metalness: 1, roughness: 0.28 }),
  ic: std({ color: '#0e1013', metalness: 0.2, roughness: 0.4 }),
  accent: std({ color: '#5ac8e6', emissive: '#5ac8e6', emissiveIntensity: 0.9, roughness: 0.4 }),
  warm: std({ color: '#ffb36b', emissive: '#ff8a2a', emissiveIntensity: 1.6, roughness: 0.4 }),
  red: std({ color: '#b3362f', metalness: 0.1, roughness: 0.5 }),
  white: std({ color: '#e8edf3', metalness: 0.1, roughness: 0.55 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0, transmission: 0 }),
}

const box = new THREE.BoxGeometry(1, 1, 1)
const cyl = new THREE.CylinderGeometry(1, 1, 1, 20)
const cylLo = new THREE.CylinderGeometry(1, 1, 1, 10)

type BoxProps = { s: V3; p?: V3; m: THREE.Material; r?: V3 }
function B({ s, p = [0, 0, 0], m, r }: BoxProps) {
  return <mesh geometry={box} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />
}
type CylProps = { r: number; h: number; p?: V3; m: THREE.Material; rot?: V3; lo?: boolean }
function C({ r, h, p = [0, 0, 0], m, rot, lo }: CylProps) {
  return <mesh geometry={lo ? cylLo : cyl} material={m} position={p} scale={[r, h, r]} rotation={rot} castShadow receiveShadow />
}

// ── hover wrapper ────────────────────────────────────────────
export function Hover({ label, children, position, rotation, scale = 1, onClick }: P & { label?: string; children: React.ReactNode; onClick?: () => void }) {
  const g = useRef<THREE.Group>(null!)
  const [h, setH] = useState(false)
  const base = typeof scale === 'number' ? scale : scale[0]
  useFrame((_, dt) => {
    const t = base * (h ? 1.05 : 1)
    g.current.scale.x += (t - g.current.scale.x) * Math.min(1, dt * 10)
    g.current.scale.y = g.current.scale.z = g.current.scale.x
  })
  return (
    <group
      ref={g}
      position={position}
      rotation={rotation}
      scale={base}
      onPointerOver={(e) => { e.stopPropagation(); setH(true); document.body.style.cursor = onClick ? 'pointer' : '' }}
      onPointerOut={() => { setH(false); document.body.style.cursor = '' }}
      onClick={onClick ? (e) => { e.stopPropagation(); onClick() } : undefined}
    >
      {children}
    </group>
  )
}

// ── instanced scatter of passives ────────────────────────────
export function Passives({ count = 40, area = [3, 1.2] as [number, number], seed = 3, position, rotation }: P & { count?: number; area?: [number, number]; seed?: number }) {
  const res = useRef<THREE.InstancedMesh>(null!)
  const cap = useRef<THREE.InstancedMesh>(null!)
  const ics = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const r = rng(seed)
    const d = new THREE.Object3D()
    const col = new THREE.Color()
    const palette = ['#c8a86a', '#2f5fb0', '#b0633a', '#2a2a2a']
    const place = (mesh: THREE.InstancedMesh, n: number, sx: number, sy: number, sz: number, rotz: boolean, colors?: string[]) => {
      for (let i = 0; i < n; i++) {
        d.position.set((r() - 0.5) * area[0], sy / 2 + 0.01, (r() - 0.5) * area[1])
        d.rotation.set(0, r() * Math.PI, rotz ? Math.PI / 2 : 0)
        if (rotz) d.position.y = sx / 2
        d.scale.set(sx, sy, sz)
        d.updateMatrix()
        mesh.setMatrixAt(i, d.matrix)
        if (colors) mesh.setColorAt(i, col.set(colors[Math.floor(r() * colors.length)]))
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    place(res.current, Math.floor(count * 0.5), 0.05, 0.14, 0.05, true, palette)
    place(cap.current, Math.floor(count * 0.3), 0.05, 0.16, 0.05, false, ['#1a3a8a', '#222', '#6b3b1a'])
    place(ics.current, Math.floor(count * 0.2), 0.22, 0.05, 0.14, false)
  }, [count, area, seed])
  return (
    <group position={position} rotation={rotation}>
      <instancedMesh ref={res} args={[cylLo, undefined, Math.floor(count * 0.5)]} castShadow><meshStandardMaterial roughness={0.6} /></instancedMesh>
      <instancedMesh ref={cap} args={[cyl, undefined, Math.floor(count * 0.3)]} castShadow><meshStandardMaterial roughness={0.5} metalness={0.3} /></instancedMesh>
      <instancedMesh ref={ics} args={[box, M.ic, Math.floor(count * 0.2)]} castShadow />
    </group>
  )
}

// ── pin header row (instanced) ───────────────────────────────
function Pins({ n, pitch = 0.1, position, rows = 1 }: { n: number; pitch?: number; position?: V3; rows?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const d = new THREE.Object3D()
    let i = 0
    for (let rr = 0; rr < rows; rr++) for (let k = 0; k < n; k++) {
      d.position.set((k - (n - 1) / 2) * pitch, 0, rr * pitch)
      d.scale.set(0.035, 0.12, 0.035)
      d.updateMatrix()
      ref.current.setMatrixAt(i++, d.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [n, pitch, rows])
  return (
    <group position={position}>
      <mesh position={[0, -0.04, ((rows - 1) * pitch) / 2]} scale={[n * pitch, 0.08, rows * pitch]} geometry={box} material={M.plastic} />
      <instancedMesh ref={ref} args={[box, M.gold, n * rows]} />
    </group>
  )
}

// ── development boards ───────────────────────────────────────
export function DevBoard({ kind, ...p }: P & { kind: 'stm32' | 'esp32' }) {
  const label = useMemo(() => labelTexture(kind === 'stm32' ? 'STM32' : 'ESP32', kind === 'stm32' ? 'NUCLEO' : 'DEVKIT', 256, 96, kind === 'stm32' ? '#5ac8e6' : '#e8a95b'), [kind])
  const led = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(({ clock }) => { if (led.current) led.current.emissiveIntensity = 0.6 + 0.6 * Math.sin(clock.elapsedTime * 3) })
  const w = kind === 'stm32' ? 1.7 : 1.15
  const d = kind === 'stm32' ? 0.62 : 0.5
  return (
    <group {...p}>
      <B s={[w, 0.05, d]} m={kind === 'stm32' ? M.pcbBlue : M.plastic} p={[0, 0.025, 0]} />
      {kind === 'stm32' ? (
        <>
          <B s={[0.4, 0.07, 0.4]} m={M.ic} p={[0.1, 0.085, 0]} />
          <B s={[0.5, 0.1, 0.2]} m={M.steel} p={[-w / 2 + 0.2, 0.1, 0]} />
          <C r={0.05} h={0.04} p={[0.7, 0.07, 0.15]} m={M.gold} lo />
          <mesh position={[0.55, 0.052, -0.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.5, 0.2]} /><meshBasicMaterial map={label} /></mesh>
        </>
      ) : (
        <>
          <B s={[0.55, 0.07, 0.36]} m={M.steel} p={[0.1, 0.085, 0]} />
          <B s={[0.3, 0.06, 0.36]} m={M.plastic} p={[0.5, 0.08, 0]} />
          <B s={[0.12, 0.08, 0.14]} m={M.steel} p={[-w / 2 + 0.07, 0.09, 0]} />
          <mesh position={[0.1, 0.122, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.45, 0.17]} /><meshBasicMaterial map={label} /></mesh>
        </>
      )}
      <mesh position={[w / 2 - 0.12, 0.06, d / 2 - 0.08]} scale={[0.06, 0.03, 0.06]} geometry={box}>
        <meshStandardMaterial ref={led} color="#3cff9a" emissive="#3cff9a" emissiveIntensity={1} />
      </mesh>
      <Pins n={kind === 'stm32' ? 15 : 15} position={[0, 0.06, d / 2 - 0.05]} />
      <Pins n={kind === 'stm32' ? 15 : 15} position={[0, 0.06, -d / 2 + 0.05]} />
    </group>
  )
}

// ── PCB with glowing traces ──────────────────────────────────
export function Pcb({ w = 1.4, d = 1, seed = 1, glow = 1.1, parts = true, trace = '#5ac8e6', ...p }: P & { w?: number; d?: number; seed?: number; glow?: number; parts?: boolean; trace?: string }) {
  const tx = useMemo(() => pcbTextures(seed, 512, 512, trace), [seed, trace])
  const mat = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(({ clock }) => { if (mat.current) mat.current.emissiveIntensity = glow * (0.75 + 0.25 * Math.sin(clock.elapsedTime * 1.6 + seed)) })
  return (
    <group {...p}>
      <B s={[w, 0.05, d]} m={M.pcb} p={[0, 0.025, 0]} />
      <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w * 0.98, d * 0.98]} />
        <meshStandardMaterial ref={mat} map={tx.map} emissiveMap={tx.emissive} emissive="#ffffff" emissiveIntensity={glow} roughness={0.5} metalness={0.2} />
      </mesh>
      {parts && <Passives count={16} area={[w * 0.8, d * 0.7]} seed={seed} position={[0, 0.05, 0]} />}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
        <C key={i} r={0.03} h={0.06} p={[x * (w / 2 - 0.07), 0.03, z * (d / 2 - 0.07)]} m={M.gold} lo />
      ))}
    </group>
  )
}

// ── oscilloscope with live waveform ──────────────────────────
export function Oscilloscope(p: P) {
  const scr = useMemo(() => canvasTex(256, 192, () => {}), [])
  const t = useRef(0)
  useFrame((_, dt) => {
    t.current += dt
    if (Math.floor(t.current * 30) === Math.floor((t.current - dt) * 30)) return
    const { ctx: c, canvas: cv, tex } = scr
    const w = cv.width, h = cv.height
    c.fillStyle = '#04100d'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = 'rgba(80,220,160,.18)'
    c.lineWidth = 1
    for (let x = 0; x <= w; x += w / 8) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke() }
    for (let y = 0; y <= h; y += h / 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke() }
    c.lineWidth = 2
    c.strokeStyle = '#4dffb0'
    c.beginPath()
    for (let x = 0; x <= w; x += 2) {
      const v = Math.sin(x * 0.07 + t.current * 5) * 0.55 + Math.sin(x * 0.21 + t.current * 9) * 0.12
      const y = h / 2 - v * (h / 2.6)
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y)
    }
    c.stroke()
    c.strokeStyle = '#ffd35a'
    c.globalAlpha = 0.8
    c.beginPath()
    for (let x = 0; x <= w; x += 2) {
      const sq = Math.sin(x * 0.07 + t.current * 5) > 0 ? 1 : -1
      const y = h / 2 - sq * h * 0.12 + h * 0.2
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y)
    }
    c.stroke()
    c.globalAlpha = 1
    tex.needsUpdate = true
  })
  useEffect(() => () => scr.tex.dispose(), [scr])
  return (
    <group {...p}>
      <B s={[1.7, 1.15, 1.1]} m={M.grey} p={[0, 0.575, 0]} />
      <B s={[1.7, 0.16, 1.1]} m={M.plastic} p={[0, 0.06, 0]} />
      <B s={[1.72, 0.05, 1.0]} m={M.darkSteel} p={[0, 1.17, -0.02]} />
      <B s={[1.1, 0.8, 0.04]} m={M.plastic} p={[-0.2, 0.62, 0.56]} />
      <mesh position={[-0.2, 0.62, 0.585]}><planeGeometry args={[1.0, 0.72]} /><meshBasicMaterial map={scr.tex} toneMapped={false} /></mesh>
      {[0, 1, 2].map((i) => <C key={i} r={0.07} h={0.08} p={[0.62, 0.95 - i * 0.26, 0.58]} rot={[Math.PI / 2, 0, 0]} m={M.steel} lo />)}
      {[0, 1, 2].map((i) => <C key={i} r={0.05} h={0.08} p={[0.46 + i * 0.16, 0.2, 0.58]} rot={[Math.PI / 2, 0, 0]} m={M.light} lo />)}
      {[0, 1].map((i) => <C key={i} r={0.06} h={0.1} p={[-0.7 + i * 0.28, 0.12, 0.58]} rot={[Math.PI / 2, 0, 0]} m={M.steel} lo />)}
      <C r={0.025} h={0.04} p={[0.85, 1.0, 0.58]} rot={[Math.PI / 2, 0, 0]} m={M.accent} lo />
    </group>
  )
}

// ── desktop monitor (PCB software) ───────────────────────────
export function Monitor({ w = 1.9, ...p }: P & { w?: number }) {
  const tex = useMemo(() => editorScreenTexture(), [])
  const h = w * 0.58
  return (
    <group {...p}>
      <B s={[0.5, 0.04, 0.38]} m={M.darkSteel} p={[0, 0.02, 0]} />
      <B s={[0.08, 0.55, 0.06]} m={M.darkSteel} p={[0, 0.3, -0.04]} />
      <B s={[w, h, 0.07]} m={M.plastic} p={[0, 0.55 + h / 2, 0]} />
      <mesh position={[0, 0.55 + h / 2, 0.037]}><planeGeometry args={[w - 0.1, h - 0.1]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  )
}

export function Keyboard(p: P) {
  return (
    <group {...p}>
      <B s={[1.1, 0.04, 0.38]} m={M.plastic} p={[0, 0.02, 0]} />
      <B s={[1.0, 0.03, 0.3]} m={M.grey} p={[0, 0.05, 0]} />
    </group>
  )
}

// ── soldering station ────────────────────────────────────────
export function SolderingStation(p: P) {
  const lcd = useMemo(() => labelTexture('350°C', 'SET 350', 128, 64, '#ffb36b'), [])
  const tip = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(({ clock }) => { if (tip.current) tip.current.emissiveIntensity = 1.2 + 0.3 * Math.sin(clock.elapsedTime * 2) })
  return (
    <group {...p}>
      <B s={[1.0, 0.34, 0.7]} m={M.grey} p={[0, 0.17, 0]} />
      <B s={[1.02, 0.04, 0.72]} m={M.plastic} p={[0, 0.36, 0]} />
      <mesh position={[-0.2, 0.2, 0.352]}><planeGeometry args={[0.36, 0.18]} /><meshBasicMaterial map={lcd} toneMapped={false} /></mesh>
      <C r={0.07} h={0.06} p={[0.28, 0.2, 0.36]} rot={[Math.PI / 2, 0, 0]} m={M.steel} lo />
      {/* stand */}
      <B s={[0.3, 0.12, 0.34]} m={M.darkSteel} p={[0.32, 0.44, -0.1]} />
      <B s={[0.04, 0.34, 0.04]} m={M.steel} p={[0.2, 0.62, -0.24]} />
      <B s={[0.04, 0.34, 0.04]} m={M.steel} p={[0.44, 0.62, -0.24]} />
      {/* iron resting in stand */}
      <group position={[0.32, 0.72, -0.1]} rotation={[0.1, 0, -0.55]}>
        <C r={0.045} h={0.7} p={[0, 0, 0]} m={M.plastic} lo />
        <C r={0.02} h={0.32} p={[0, -0.5, 0]} m={M.steel} lo />
        <mesh position={[0, -0.7, 0]} scale={[0.02, 0.1, 0.02]} geometry={cylLo}>
          <meshStandardMaterial ref={tip} color="#ffb36b" emissive="#ff7a1a" emissiveIntensity={1.4} />
        </mesh>
      </group>
      <pointLight position={[0.1, 0.5, 0.3]} color="#ff9a4a" intensity={0.5} distance={2.5} />
    </group>
  )
}

// ── small tools ──────────────────────────────────────────────
export function Tools(p: P) {
  return (
    <group {...p}>
      <group position={[0, 0.045, 0]} rotation={[0, 0.5, 0]}>
        <B s={[0.12, 0.05, 0.6]} m={M.red} p={[0, 0, 0.1]} />
        <B s={[0.05, 0.04, 0.4]} m={M.steel} p={[0, 0, -0.35]} />
      </group>
      <group position={[0.4, 0.04, 0.15]} rotation={[0, -0.3, 0]}>
        <B s={[0.1, 0.05, 0.5]} m={M.plastic} p={[0, 0, 0]} />
        <B s={[0.03, 0.03, 0.3]} m={M.steel} p={[0, 0, -0.38]} />
      </group>
      <C r={0.012} h={0.8} p={[-0.45, 0.02, 0.1]} rot={[0, 0, Math.PI / 2]} m={M.light} lo />
      <group position={[-0.7, 0, -0.1]}>
        <C r={0.12} h={0.25} p={[0, 0.125, 0]} m={M.steel} />
        <C r={0.012} h={0.15} p={[0.02, 0.32, 0]} m={M.red} lo />
        <C r={0.012} h={0.15} p={[-0.03, 0.32, 0.02]} m={M.plastic} lo />
      </group>
    </group>
  )
}

// ── VTOL drone ───────────────────────────────────────────────
export function VtolDrone({ spin = 1, ...p }: P & { spin?: number }) {
  const rotors = useRef<THREE.Group[]>([])
  const push = useRef<THREE.Mesh>(null!)
  useFrame((_, dt) => {
    rotors.current.forEach((r, i) => { if (r) r.rotation.y += dt * 14 * spin * (i % 2 ? 1 : -1) })
    if (push.current) push.current.rotation.x += dt * 20 * spin
  })
  const pos: V3[] = [[-0.55, 0.1, 0.45], [0.55, 0.1, 0.45], [-0.55, 0.1, -0.45], [0.55, 0.1, -0.45]]
  return (
    <group {...p}>
      <mesh position={[0, 0, 0]} scale={[0.16, 0.14, 0.9]} castShadow><sphereGeometry args={[1, 18, 12]} /><primitive object={M.white} attach="material" /></mesh>
      <B s={[1.7, 0.03, 0.34]} m={M.light} p={[0, 0.03, 0.05]} />
      <B s={[0.05, 0.05, 1.0]} m={M.darkSteel} p={[-0.55, 0.05, 0]} />
      <B s={[0.05, 0.05, 1.0]} m={M.darkSteel} p={[0.55, 0.05, 0]} />
      <B s={[0.5, 0.025, 0.16]} m={M.light} p={[0, 0.08, -0.82]} />
      <B s={[0.025, 0.2, 0.16]} m={M.light} p={[0, 0.16, -0.82]} />
      {pos.map((q, i) => (
        <group key={i} position={q}>
          <C r={0.04} h={0.06} m={M.plastic} lo />
          <group ref={(g) => { if (g) rotors.current[i] = g }} position={[0, 0.05, 0]}>
            <B s={[0.5, 0.008, 0.03]} m={M.plastic} />
          </group>
        </group>
      ))}
      <mesh ref={push} position={[0, 0, -0.92]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.01, 0.0, 0.0]} />
      </mesh>
      <B s={[0.03, 0.2, 0.03]} m={M.plastic} p={[0, 0, -0.93]} />
      <C r={0.03} h={0.05} p={[0, 0, 0.9]} m={M.accent} rot={[Math.PI / 2, 0, 0]} lo />
    </group>
  )
}

// ── project models ───────────────────────────────────────────
function Wheel({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <C r={0.16} h={0.1} rot={[0, 0, Math.PI / 2]} m={M.plastic} />
      <C r={0.08} h={0.11} rot={[0, 0, Math.PI / 2]} m={M.steel} lo />
    </group>
  )
}

export function LineRobot(p: P) {
  return (
    <group {...p}>
      <B s={[0.7, 0.06, 0.9]} m={M.pcb} p={[0, 0.22, 0]} />
      <B s={[0.4, 0.1, 0.25]} m={M.plastic} p={[0, 0.3, 0.1]} />
      <B s={[0.3, 0.07, 0.3]} m={M.ic} p={[0, 0.28, -0.2]} />
      <Wheel p={[-0.4, 0.16, 0]} /><Wheel p={[0.4, 0.16, 0]} />
      <C r={0.05} h={0.1} p={[0, 0.14, -0.38]} m={M.steel} lo />
      <B s={[0.8, 0.03, 0.12]} m={M.pcbBlue} p={[0, 0.2, 0.55]} />
      {Array.from({ length: 8 }, (_, i) => (
        <B key={i} s={[0.05, 0.05, 0.05]} m={i % 2 ? M.accent : M.red} p={[-0.34 + i * 0.097, 0.17, 0.6]} />
      ))}
    </group>
  )
}

export function MazeRobot(p: P) {
  const puck = useRef<THREE.Group>(null!)
  useFrame((_, dt) => { puck.current.rotation.y += dt * 5 })
  return (
    <group {...p}>
      <B s={[0.6, 0.1, 0.9]} m={M.darkSteel} p={[0, 0.26, 0]} />
      <B s={[0.4, 0.14, 0.5]} m={M.grey} p={[0, 0.38, 0.05]} />
      <Wheel p={[-0.4, 0.2, 0.05]} /><Wheel p={[0.4, 0.2, 0.05]} />
      <C r={0.05} h={0.12} p={[0, 0.16, -0.38]} m={M.steel} lo />
      <B s={[0.08, 0.2, 0.08]} m={M.plastic} p={[0, 0.55, 0.3]} />
      <B s={[0.16, 0.1, 0.1]} m={M.ic} p={[0, 0.7, 0.32]} />
      <mesh position={[0, 0.7, 0.38]}><sphereGeometry args={[0.03, 10, 8]} /><primitive object={M.accent} attach="material" /></mesh>
      <C r={0.05} h={0.26} p={[0, 0.58, -0.12]} m={M.steel} lo />
      <group ref={puck} position={[0, 0.78, -0.12]}>
        <C r={0.15} h={0.1} m={M.plastic} />
        <B s={[0.12, 0.04, 0.04]} m={M.accent} p={[0.13, 0.02, 0]} />
        <C r={0.05} h={0.1} p={[0, 0.07, 0]} m={M.steel} lo />
      </group>
    </group>
  )
}
export function DoorLockModel(p: P) {
  const led = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(({ clock }) => { if (led.current) led.current.emissiveIntensity = 0.5 + 1.2 * (Math.sin(clock.elapsedTime * 6) > 0 ? 1 : 0.1) })
  return (
    <group {...p}>
      <B s={[1.7, 0.05, 1.1]} m={M.pcb} p={[0, 0.025, 0]} />
      {[-0.62, -0.2, 0.22, 0.64].map((x, i) => (
        <group key={i} position={[x, 0.05, -0.15]}>
          <B s={[0.3, 0.09, 0.52]} m={M.ic} p={[0, 0.045, 0]} />
          <B s={[0.38, 0.02, 0.5]} m={M.steel} p={[0, 0.01, 0]} />
          <B s={[0.04, 0.02, 0.04]} m={M.light} p={[-0.09, 0.095, -0.2]} />
        </group>
      ))}
      <group position={[-0.1, 0.05, 0.38]}>
        <B s={[0.3, 0.09, 0.3]} m={M.ic} p={[0, 0.045, 0]} />
        <B s={[0.04, 0.02, 0.04]} m={M.light} p={[-0.09, 0.095, -0.09]} />
      </group>
      {[0.35, 0.55, 0.75].map((x, i) => <B key={i} s={[0.12, 0.05, 0.12]} m={M.plastic} p={[x, 0.07, 0.4]} />)}
      <mesh position={[-0.6, 0.1, 0.4]}><sphereGeometry args={[0.07, 12, 10]} /><meshStandardMaterial color="#3cff9a" emissive="#3cff9a" emissiveIntensity={1.2} /></mesh>
      <mesh position={[-0.4, 0.1, 0.4]}><sphereGeometry args={[0.07, 12, 10]} /><meshStandardMaterial ref={led} color="#ff4a3d" emissive="#ff4a3d" emissiveIntensity={1} /></mesh>
      <B s={[1.5, 0.01, 0.05]} m={M.gold} p={[0, 0.053, 0.14]} />
    </group>
  )
}
export function RescueQuad(p: P) {
  const props = useRef<THREE.Group[]>([])
  const lidar = useRef<THREE.Group>(null!)
  useFrame((_, dt) => {
    props.current.forEach((g, i) => { if (g) g.rotation.y += dt * 22 * (i % 2 ? 1 : -1) })
    if (lidar.current) lidar.current.rotation.y += dt * 5
  })
  const arms: V3[] = [[0.62, 0.0, 0.62], [-0.62, 0.0, 0.62], [0.62, 0.0, -0.62], [-0.62, 0.0, -0.62]]
  return (
    <group {...p}>
      <B s={[0.5, 0.12, 0.5]} m={M.grey} p={[0, 0.34, 0]} />
      <B s={[0.38, 0.06, 0.38]} m={M.pcbBlue} p={[0, 0.43, 0]} />
      <B s={[0.3, 0.05, 0.22]} m={M.accent} p={[0, 0.48, 0.02]} />
      {arms.map((a, i) => (
        <group key={i}>
          <B s={[0.08, 0.05, 1.05]} m={M.darkSteel} p={[a[0] / 2, 0.34, a[2] / 2]} r={[0, Math.atan2(a[0], a[2]), 0]} />
          <group position={[a[0], 0.36, a[2]]}>
            <C r={0.07} h={0.1} m={M.plastic} lo />
            <group ref={(g) => { if (g) props.current[i] = g }} position={[0, 0.07, 0]}>
              <B s={[0.62, 0.01, 0.045]} m={M.light} />
            </group>
          </group>
          <B s={[0.03, 0.26, 0.03]} m={M.plastic} p={[a[0] * 0.5, 0.2, a[2] * 0.5]} />
        </group>
      ))}
      <B s={[0.9, 0.02, 0.05]} m={M.plastic} p={[0, 0.07, 0.31]} />
      <B s={[0.9, 0.02, 0.05]} m={M.plastic} p={[0, 0.07, -0.31]} />
      <group ref={lidar} position={[0, 0.66, 0]}>
        <C r={0.11} h={0.1} m={M.plastic} />
        <B s={[0.1, 0.04, 0.04]} m={M.accent} p={[0.1, 0.02, 0]} />
      </group>
      <C r={0.03} h={0.1} p={[0, 0.54, 0]} m={M.steel} lo />
    </group>
  )
}
export function PcbShowcase(p: P) {
  return (
    <group {...p}>
      <Pcb w={1.3} d={0.95} seed={21} position={[0, 0.0, 0]} rotation={[0, 0.2, 0]} />
      <Pcb w={1.0} d={0.7} seed={33} position={[0.1, 0.22, 0]} rotation={[0, -0.25, 0]} trace="#e8a95b" />
      <Pcb w={0.7} d={0.5} seed={45} position={[0.15, 0.44, 0]} rotation={[0, 0.5, 0]} />
    </group>
  )
}

export const projectModels: Record<string, (p: P) => JSX.Element> = {
  aeroresq: (p) => <VtolDrone {...p} position={[0, 0.6, 0]} scale={0.85} />,
  'pid-line': (p) => <LineRobot {...p} />,
  'door-lock': (p) => <DoorLockModel {...p} />,
  'rescue-quad': (p) => <RescueQuad {...p} />,
  'maze-robot': (p) => <MazeRobot {...p} />,
  pcb: (p) => <PcbShowcase {...p} />,
}

// ── drone shelf, workbench, wall ─────────────────────────────
export function Workbench({ w = 11, d = 3.4, ...p }: P & { w?: number; d?: number }) {
  return (
    <group {...p}>
      <B s={[w, 0.2, d]} m={M.wood} p={[0, 0.9, 0]} />
      <B s={[w, 0.05, d + 0.04]} m={M.darkSteel} p={[0, 0.8, 0]} />
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => (
        <B key={`${x}${z}`} s={[0.22, 0.8, 0.22]} m={M.darkSteel} p={[x * (w / 2 - 0.25), 0.4, z * (d / 2 - 0.25)]} />
      )))}
      <B s={[w - 0.5, 0.08, d - 0.5]} m={M.darkSteel} p={[0, 0.25, 0]} />
      <mesh position={[0, 1.005, 0.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[w * 0.7, d * 0.6]} /><primitive object={M.mat} attach="material" /></mesh>
    </group>
  )
}

export function Shelf({ w = 4, ...p }: P & { w?: number }) {
  return (
    <group {...p}>
      <B s={[w, 0.1, 0.9]} m={M.wood} />
      {[-1, 1].map((x) => <B key={x} s={[0.08, 0.5, 0.7]} m={M.darkSteel} p={[x * (w / 2 - 0.3), -0.3, -0.05]} />)}
    </group>
  )
}

export function StorageBins({ n = 3, ...p }: P & { n?: number }) {
  return (
    <group {...p}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[i * 0.62, 0, 0]}>
          <B s={[0.55, 0.32, 0.5]} m={i % 2 ? M.grey : M.darkSteel} p={[0, 0.16, 0]} />
          <B s={[0.3, 0.1, 0.02]} m={M.accent} p={[0, 0.2, 0.26]} />
        </group>
      ))}
    </group>
  )
}

// floating chip (about / skills)
export function Chip({ w = 0.6, d = 0.6, m = M.ic, ...p }: P & { w?: number; d?: number; m?: THREE.Material }) {
  const pins = useMemo(() => Array.from({ length: 8 }, (_, i) => i), [])
  return (
    <group {...p}>
      <B s={[w, 0.1, d]} m={m} p={[0, 0, 0]} />
      {pins.map((i) => <B key={i} s={[0.04, 0.03, 0.1]} m={M.steel} p={[-w / 2 + 0.07 + i * (w - 0.14) / 7, -0.02, d / 2 + 0.04]} />)}
      {pins.map((i) => <B key={`b${i}`} s={[0.04, 0.03, 0.1]} m={M.steel} p={[-w / 2 + 0.07 + i * (w - 0.14) / 7, -0.02, -d / 2 - 0.04]} />)}
      <mesh position={[-w / 2 + 0.1, 0.055, -d / 2 + 0.1]} scale={0.03} geometry={new THREE.SphereGeometry(1, 8, 6)} material={M.steel} />
    </group>
  )
}
