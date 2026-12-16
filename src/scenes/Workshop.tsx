import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { view, orb, STATION_GAP } from '../lib/state'
import { labelTexture, pegboardTexture, schematicTexture } from '../lib/textures'
import { skillTexture } from '../data/logos'
import { skillGroups, projects } from '../data/profile'
import {
  DevBoard, Hover, Keyboard, MazeRobot, LineRobot, M, Monitor, Oscilloscope, Passives, Pcb, Chip,
  Shelf, SolderingStation, StorageBins, Tools, VtolDrone, Workbench, projectModels,
} from './models'

const G = STATION_GAP
const smooth = (t: number) => t * t * (3 - 2 * t)

// ── camera poses (one per section) ───────────────────────────
function poses(lite: boolean) {
  const look = lite ? [0, 4.8, 0] : [-1.9, 2.0, 0]
  const dist = lite ? 13.5 : 13.7
  const h = lite ? 3.6 : 3.3
  return [0, 1, 2, 3, 4].map((i) => {
    const x = i * G
    let l = new THREE.Vector3(x + look[0], look[1], look[2])
    let d = dist
    if (i === 1 && !lite) l = new THREE.Vector3(x - 2.4, look[1], 0)
    if (i === 4 && !lite) l = new THREE.Vector3(x - 1.1, look[1], 0)
    if (i === 2) { l = new THREE.Vector3(x + (lite ? 3.2 : 0.6), lite ? 3.8 : 1.5, 0); d = lite ? 13 : 12.4 }
    if (i === 3) { l = new THREE.Vector3(x + (lite ? 2.4 : -0.2), lite ? 5.2 : 3.2, 0); d = lite ? 15 : 12.8 }
    return { pos: new THREE.Vector3(l.x + (lite ? 0 : 1.2), l.y + h - 1.6, d), look: l }
  })
}

const lookNow = new THREE.Vector3()

function Rig({ lite }: { lite: boolean }) {
  const { camera } = useThree()
  const P = useMemo(() => poses(lite), [lite])
  const sp = useRef(0)
  const pos = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const mx = useRef(0), my = useRef(0)
  const cur = useRef([0, 0, 1]) // current yaw, pitch, zoom
  useFrame((_, dt) => {
    sp.current += (view.p - sp.current) * (1 - Math.exp(-dt * 3.2))
    const p = Math.max(0, Math.min(4, sp.current))
    const i = Math.min(3, Math.floor(p))
    const f = smooth(p - i)
    pos.lerpVectors(P[i].pos, P[i + 1].pos, f)
    look.lerpVectors(P[i].look, P[i + 1].look, f)
    pos.y += Math.sin(f * Math.PI) * 0.8
    mx.current += (view.mx - mx.current) * Math.min(1, dt * 3)
    my.current += (view.my - my.current) * Math.min(1, dt * 3)
    // 360° orbit around the current station (offsets return to 0 when reset)
    {
      const k = 1 - Math.exp(-dt * 6)
      cur.current[0] += (orb.yaw - cur.current[0]) * k
      cur.current[1] += (orb.pitch - cur.current[1]) * k
      cur.current[2] += (orb.zoom - cur.current[2]) * k
      tmp.copy(pos).sub(look)
      const len = tmp.length()
      const th = Math.atan2(tmp.x, tmp.z) + cur.current[0]
      const ph = Math.max(0.3, Math.min(1.5, Math.acos(tmp.y / len) + cur.current[1]))
      const rad = len * cur.current[2]
      pos.set(look.x + rad * Math.sin(ph) * Math.sin(th), look.y + rad * Math.cos(ph), look.z + rad * Math.sin(ph) * Math.cos(th))
    }
    if (!lite && !view.orbit) { pos.x += mx.current * 0.5; pos.y += my.current * 0.25 }
    // gently look toward hovered project
    if (Math.abs(p - 2) < 0.4 && view.focus >= 0 && !lite && !view.orbit) look.x += ((view.focus % 3) - 1) * 0.35
    camera.position.copy(pos)
    camera.lookAt(look)
    lookNow.copy(look)
  })
  return null
}

function KeyLight({ shadows }: { shadows: boolean }) {
  const l = useRef<THREE.DirectionalLight>(null!)
  useFrame(() => {
    l.current.position.set(lookNow.x + 4, 11, 7)
    l.current.target.position.copy(lookNow)
    l.current.target.updateMatrixWorld()
  })
  return (
    <directionalLight ref={l} color="#ffd8a6" intensity={3.2} castShadow={shadows} shadow-mapSize={[1536, 1536]} shadow-bias={-0.0004} shadow-normalBias={0.04}
      shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={8} shadow-camera-bottom={-4} shadow-camera-near={1} shadow-camera-far={30} />
  )
}

// ── shared room ──────────────────────────────────────────────
function Room() {
  const peg = useMemo(() => { const t = pegboardTexture(); t.repeat.set(110, 5); return t }, [])
  const poster = useMemo(() => schematicTexture(), [])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2 * G, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 24]} />
        <meshStandardMaterial color="#141b27" roughness={0.38} metalness={0.25} />
      </mesh>
      <mesh position={[2 * G, 4.5, -3.4]} receiveShadow>
        <planeGeometry args={[120, 9]} />
        <meshStandardMaterial color="#0f1724" roughness={0.85} />
      </mesh>
      <mesh position={[2 * G, 5.2, -3.37]}>
        <planeGeometry args={[120, 4.2]} />
        <meshStandardMaterial map={peg} roughness={0.7} metalness={0.2} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} position={[i * G, 0, 0]}>
          <mesh position={[0, 8.2, -3.2]}><boxGeometry args={[14, 0.06, 0.12]} /><meshStandardMaterial color="#ffd9a8" emissive="#ffb36b" emissiveIntensity={1.6} /></mesh>
          <mesh position={[-5.5, 5.4, -3.33]}><planeGeometry args={[2.8, 1.75]} /><meshBasicMaterial map={poster} toneMapped={false} /></mesh>
          <pointLight position={[1, 5, 2]} color="#4aa9d8" intensity={45} distance={16} decay={2} />
        </group>
      ))}
    </group>
  )
}

// ── stations ─────────────────────────────────────────────────
function Home({ lite }: { lite: boolean }) {
  return (
    <group position={[0, 0, 0]}>
      <Workbench w={11} d={3.2} />
      <Hover label="PCB design workstation" position={[-3.4, 1.0, -0.9]} rotation={[0, 0.25, 0]}><Monitor /></Hover>
      <Keyboard position={[-3.0, 1.0, 0.3]} rotation={[0, 0.12, 0]} />
      <Hover label="Oscilloscope" position={[-0.6, 1.0, -0.75]} rotation={[0, -0.12, 0]}><Oscilloscope /></Hover>
      <Hover label="Soldering station" position={[2.4, 1.0, -0.55]} rotation={[0, -0.35, 0]}><SolderingStation /></Hover>
      <Hover label="STM32 board" position={[0.0, 1.0, 0.85]} rotation={[0, 0.3, 0]}><DevBoard kind="stm32" /></Hover>
      <Hover label="ESP32 board" position={[1.8, 1.0, 0.95]} rotation={[0, -0.2, 0]}><DevBoard kind="esp32" /></Hover>
      <Hover label="Custom PCB" position={[3.6, 1.0, 0.7]} rotation={[0, 0.4, 0]}><Pcb seed={5} /></Hover>
      <Passives count={36} area={[2.4, 0.9]} seed={9} position={[-1.8, 1.0, 1.0]} />
      <Tools position={[4.7, 1.0, -0.5]} />
      {/* shelf with the VTOL drone */}
      <Shelf w={4.2} position={[-2.3, 3.5, -2.8]} />
      <Hover label="VTOL drone" position={[-2.3, 3.62, -2.8]} rotation={[0, 0.5, 0]}><VtolDrone spin={0.25} /></Hover>
      <Shelf w={3.4} position={[2.6, 3.0, -2.8]} />
      <StorageBins position={[1.5, 3.05, -2.8]} n={3} />
      {!lite && <Hover label="Line following robot" position={[5.4, 1.0, 0.8]} rotation={[0, -0.6, 0]} scale={0.6}><LineRobot /></Hover>}
    </group>
  )
}

function About({ lite }: { lite: boolean }) {
  const board = useRef<THREE.Group>(null!)
  useFrame((_, dt) => { board.current.rotation.y += dt * 0.5 })
  return (
    <group position={[G, 0, 0]}>
      <Workbench w={9.6} d={3.2} />
      <Hover label="PCB design workstation" position={[-3.0, 1.0, -0.9]} rotation={[0, 0.2, 0]}><Monitor w={2.1} /></Hover>
      <Keyboard position={[-2.7, 1.0, 0.3]} />
      <Passives count={30} area={[2, 0.8]} seed={4} position={[-0.8, 1.0, 0.9]} />
      <Hover label="Oscilloscope" position={[3.0, 1.0, -0.7]} rotation={[0, -0.2, 0]}><Oscilloscope /></Hover>
      <Hover label="Soldering station" position={[4.3, 1.0, 0.5]} rotation={[0, -0.7, 0]} scale={0.8}><SolderingStation /></Hover>
      <group ref={board} position={[0.9, 3.0, -0.2]}>
        <group scale={2.3} rotation={[0.35, 0, 0.12]}><DevBoard kind="stm32" /></group>
      </group>
      <mesh position={[0.9, 1.3, -0.2]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.9, 0.96, 48]} /><meshBasicMaterial color="#5ac8e6" transparent opacity={0.55} /></mesh>
      {!lite && (
        <>
          <Float speed={1.4} floatIntensity={0.7} rotationIntensity={0.5} position={[-0.6, 4.4, 0.4]}><Chip m={M.ic} /></Float>
          <Float speed={1.1} floatIntensity={0.6} rotationIntensity={0.6} position={[3.2, 3.9, 0.6]}><Pcb w={0.9} d={0.65} seed={12} parts={false} /></Float>
          <Float speed={1.7} floatIntensity={0.5} rotationIntensity={0.7} position={[2.6, 5.0, -0.4]}><DevBoard kind="esp32" /></Float>
          <Float speed={1.3} floatIntensity={0.8} rotationIntensity={0.4} position={[-1.4, 3.2, 0.8]}><Chip w={0.45} d={0.45} m={M.pcbBlue} /></Float>
        </>
      )}
      <Shelf w={4.2} position={[3.4, 3.5, -2.8]} />
      <Hover label="VTOL drone" position={[3.4, 3.62, -2.8]} rotation={[0, -0.4, 0]} scale={0.8}><VtolDrone spin={0.2} /></Hover>
    </group>
  )
}

const shortNames = ['Autonomous VTOL', 'PID Robot', 'Door Lock', 'Rescue Quad', 'Maze Robot', 'Flight Controller']

function Pedestal({ i, onSelect }: { i: number; onSelect: (i: number) => void }) {
  const g = useRef<THREE.Group>(null!)
  const ring = useRef<THREE.MeshBasicMaterial>(null!)
  const tag = useMemo(() => labelTexture(shortNames[i], String(i + 1).padStart(2, '0'), 256, 96), [i])
  const x = (i % 3) * 2.8 + 0.4
  const z = i < 3 ? -1.35 : 1.35
  const Model = projectModels[projects[i].id]
  useFrame((_, dt) => {
    const on = view.focus === i
    g.current.rotation.y += dt * (on ? 1.3 : 0.28)
    const ty = on ? 0.35 : 0
    g.current.position.y += (ty - g.current.position.y) * Math.min(1, dt * 6)
    ring.current.opacity += ((on ? 0.95 : 0.35) - ring.current.opacity) * Math.min(1, dt * 8)
  })
  return (
    <group
      position={[x, 0, z]}
      onPointerOver={(e) => { e.stopPropagation(); view.focus = i; document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { if (view.focus === i) view.focus = -1; document.body.style.cursor = '' }}
      onClick={(e) => { e.stopPropagation(); if (!view.orbit) onSelect(i) }}
    >
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow><cylinderGeometry args={[1.05, 1.15, 0.4, 32]} /><primitive object={M.darkSteel} attach="material" /></mesh>
      <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.95, 1.0, 48]} /><meshBasicMaterial ref={ring} color="#5ac8e6" transparent opacity={0.35} /></mesh>
      <mesh position={[0, 0.16, 1.17]} rotation={[-0.12, 0, 0]}><planeGeometry args={[1.4, 0.52]} /><meshBasicMaterial map={tag} toneMapped={false} /></mesh>
      <group ref={g} position={[0, 0, 0]}><group position={[0, 0.42, 0]} scale={0.95}><Model /></group></group>
    </group>
  )
}

function Projects({ onSelect }: { onSelect: (i: number) => void }) {
  return (
    <group position={[2 * G, 0, 0]}>
      <mesh position={[2.6, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[10, 6]} /><meshStandardMaterial color="#0c121c" roughness={0.6} metalness={0.4} /></mesh>
      {projects.map((_, i) => <Pedestal key={i} i={i} onSelect={onSelect} />)}
      <spotLight position={[2.6, 8, 3]} angle={0.8} penumbra={0.8} intensity={90} color="#cfe6ff" distance={20} target-position={[2.6, 0, 0]} />
    </group>
  )
}

function SkillTile({ name, group, position }: { name: string; group: string; position: [number, number, number] }) {
  const tex = useMemo(() => skillTexture(name, group), [name, group])
  return (
    <Float speed={1.2} floatIntensity={0.25} rotationIntensity={0.08} position={position}>
      <Hover label={name} scale={1}>
        <mesh castShadow><boxGeometry args={[1.5, 0.75, 0.1]} /><primitive object={M.grey} attach="material" /></mesh>
        <mesh position={[0, 0, 0.056]}><planeGeometry args={[1.44, 0.69]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        <Chip w={0.26} d={0.18} m={M.ic} position={[0, 0.5, 0]} />
      </Hover>
    </Float>
  )
}

function Skills() {
  return (
    <group position={[3 * G, 0, 0]}>
      <mesh position={[2.4, 3.6, -2.2]} receiveShadow><boxGeometry args={[9, 6.6, 0.12]} /><primitive object={M.darkSteel} attach="material" /></mesh>
      {skillGroups.map((gp, r) => {
        const y = 5.95 - r * 0.98
        return (
          <group key={gp.id}>
            <mesh position={[2.4, y - 0.42, -2.0]}><boxGeometry args={[8.6, 0.05, 0.5]} /><primitive object={M.steel} attach="material" /></mesh>
            <mesh position={[2.4, y - 0.4, -1.74]}><boxGeometry args={[8.6, 0.015, 0.02]} /><primitive object={M.accent} attach="material" /></mesh>
            {gp.items.map((it, k) => <SkillTile key={it} name={it} group={gp.title} position={[-0.6 + k * 1.75 + 0.9, y, -1.5]} />)}
          </group>
        )
      })}
      <Workbench w={9} d={2.4} position={[2.4, 0, 0.2]} />
      <DevBoard kind="stm32" position={[1.2, 1.0, 0.5]} rotation={[0, 0.3, 0]} />
      <DevBoard kind="esp32" position={[3.4, 1.0, 0.4]} rotation={[0, -0.3, 0]} />
      <Passives count={24} area={[1.4, 0.7]} seed={14} position={[5.2, 1.0, 0.3]} />
    </group>
  )
}

function Contact({ lite }: { lite: boolean }) {
  return (
    <group position={[4 * G, 0, 0]}>
      <Workbench w={11} d={3.2} />
      <group position={[3.4, 1.0, -0.8]} rotation={[0, -0.18, 0]}>
        <Monitor w={3.2} />
      </group>
      <Keyboard position={[3.4, 1.0, 0.6]} rotation={[0, -0.1, 0]} scale={1.2} />
      <Hover label="Custom PCB" position={[0.4, 1.0, 0.7]} rotation={[0, 0.3, 0]}><Pcb seed={31} w={1.7} d={1.2} /></Hover>
      <Hover label="Soldering station" position={[0.8, 1.0, -0.8]} rotation={[0, 0.3, 0]}><SolderingStation /></Hover>
      <Tools position={[5.6, 1.0, 0.7]} />
      {!lite && <Hover label="LiDAR robot" position={[-1.4, 1.0, 0.7]} scale={0.6} rotation={[0, 0.6, 0]}><MazeRobot /></Hover>}
    </group>
  )
}

// ── canvas ───────────────────────────────────────────────────
export default function Workshop({ lite, paused, onSelect }: { lite: boolean; paused: boolean; onSelect: (i: number) => void }) {
  const shadows = !lite
  useEffect(() => {
    const move = (e: PointerEvent) => { view.mx = (e.clientX / window.innerWidth) * 2 - 1; view.my = -((e.clientY / window.innerHeight) * 2 - 1) }
    let drag = false, lx = 0, ly = 0
    const down = (e: PointerEvent) => { if (view.orbit && e.target instanceof HTMLCanvasElement) { drag = true; lx = e.clientX; ly = e.clientY } }
    const mv = (e: PointerEvent) => {
      move(e)
      if (!drag || !view.orbit) return
      orb.yaw -= (e.clientX - lx) * 0.006
      orb.pitch = Math.max(-1.0, Math.min(1.0, orb.pitch - (e.clientY - ly) * 0.005))
      lx = e.clientX; ly = e.clientY
    }
    const up = () => { drag = false }
    const wheel = (e: WheelEvent) => { if (view.orbit) orb.zoom = Math.max(0.35, Math.min(1.6, orb.zoom * Math.exp(e.deltaY * 0.001))) }
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', mv)
    window.addEventListener('pointerup', up)
    window.addEventListener('wheel', wheel, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', mv)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('wheel', wheel)
    }
  }, [])
  return (
    <Canvas
      className="!fixed inset-0 z-0"
      shadows={shadows}
      dpr={lite ? [1, 1.25] : [1, 1.75]}
      camera={{ fov: lite ? 46 : 38, near: 0.1, far: 80, position: [0, 3, 10] }}
      gl={{ antialias: !lite, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      frameloop={paused ? 'never' : 'always'}
      onCreated={({ gl }) => { gl.toneMappingExposure = 1.3; gl.shadowMap.type = THREE.PCFSoftShadowMap }}
    >
      <color attach="background" args={['#0a0f18']} />
      <fog attach="fog" args={['#0a0f18', 18, 46]} />
      <ambientLight intensity={0.7} color="#9db4d2" />
      <hemisphereLight args={['#9db8d8', '#241c16', 1.0]} />
      <KeyLight shadows={shadows} />
      <Environment resolution={128} frames={1} environmentIntensity={0.9}>
        <Lightformer form="rect" intensity={2.2} color="#ffd9a8" position={[0, 6, -4]} scale={[14, 2, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#7ec8ec" position={[-8, 3, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[6, 5, 4]} scale={4} />
      </Environment>
      <Rig lite={lite} />
      <Room />
      <Home lite={lite} />
      <About lite={lite} />
      <Projects onSelect={onSelect} />
      <Skills />
      <Contact lite={lite} />
    </Canvas>
  )
}
