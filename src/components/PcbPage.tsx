import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Lightformer } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import * as THREE from 'three'
import { profile, type Project } from '../data/profile'
import RealBoard from '../scenes/RealBoard'
import { M } from '../scenes/models'
import { labelTexture, pegboardTexture, schematicTexture } from '../lib/textures'
import { view } from '../lib/state'

const GAP = 5.6

/** Same workshop room as the main scene: floor, wall, pegboard, light strip, poster. */
function Room() {
  const peg = useMemo(() => { const t = pegboardTexture(); t.repeat.set(60, 5); return t }, [])
  const poster = useMemo(() => schematicTexture(), [])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 24]} />
        <meshStandardMaterial color="#141b27" roughness={0.38} metalness={0.25} />
      </mesh>
      <mesh position={[0, 4.5, -3.4]}><planeGeometry args={[80, 9]} /><meshStandardMaterial color="#0f1724" roughness={0.85} /></mesh>
      <mesh position={[0, 5.2, -3.37]}><planeGeometry args={[80, 4.2]} /><meshStandardMaterial map={peg} roughness={0.7} metalness={0.2} /></mesh>
      <mesh position={[0, 8.2, -3.2]}><boxGeometry args={[14, 0.06, 0.12]} /><meshStandardMaterial color="#ffd9a8" emissive="#ffb36b" emissiveIntensity={1.6} /></mesh>
      <mesh position={[-5.5, 5.4, -3.33]}><planeGeometry args={[2.8, 1.75]} /><meshBasicMaterial map={poster} toneMapped={false} /></mesh>
      <pointLight position={[1, 5, 2]} color="#4aa9d8" intensity={45} distance={16} decay={2} />
    </group>
  )
}

/** A display pedestal with a name tag; the board floats and turns above it. */
function BoardPedestal({ n, board, x, hot, onHover, onOpen }: { n: number; board: Project; x: number; hot: boolean; onHover: (h: boolean) => void; onOpen: () => void }) {
  const g = useRef<THREE.Group>(null!)
  const lift = useRef<THREE.Group>(null!)
  const ring = useRef<THREE.MeshBasicMaterial>(null!)
  const tag = useMemo(() => labelTexture(board.tag ?? board.title, String(n + 1).padStart(2, '0'), 256, 96), [board, n])
  useFrame((_, dt) => {
    g.current.rotation.y += dt * (hot ? 1.2 : 0.3)
    lift.current.position.y += ((hot ? 0.3 : 0) - lift.current.position.y) * Math.min(1, dt * 6)
    ring.current.opacity += ((hot ? 0.95 : 0.35) - ring.current.opacity) * Math.min(1, dt * 8)
  })
  return (
    <group
      position={[x, 0, 0]}
      onPointerOver={(e) => { e.stopPropagation(); onHover(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { onHover(false); document.body.style.cursor = '' }}
      onClick={(e) => { e.stopPropagation(); onOpen() }}
    >
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[1.9, 2.1, 0.4, 48]} /><primitive object={M.darkSteel} attach="material" /></mesh>
      <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.75, 1.83, 64]} /><meshBasicMaterial ref={ring} color="#5ac8e6" transparent opacity={0.35} /></mesh>
      <mesh position={[0, 0.42, 2.13]} rotation={[-0.12, 0, 0]}><planeGeometry args={[1.9, 0.71]} /><meshBasicMaterial map={tag} toneMapped={false} /></mesh>
      <group ref={lift}>
        <Float speed={1.5} floatIntensity={0.5} rotationIntensity={0.1} floatingRange={[0, 0.25]}>
          <group position={[0, 1.15, 0]} rotation={[0.28, 0, 0]}>
            <group ref={g}><RealBoard id={board.id} /></group>
          </group>
        </Float>
      </group>
    </group>
  )
}

/** Moves the view so the boards sit to the right of the text panel (centred on phones). */
function Camera({ count }: { count: number }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  useFrame(() => {
    const wide = size.width >= 900
    const back = 14 + (count - 1) * 3.5
    const shift = wide ? -2.9 : 0
    camera.position.set(shift, wide ? 3.8 : 4, wide ? back : back + 3)
    camera.lookAt(shift, wide ? 1.0 : 1.2, 0)
  })
  return null
}

export default function PcbPage({ project, onClose, onOpenBoard }: { project: Project | null; onClose: () => void; onOpenBoard: (n: number) => void }) {
  const [hot, setHot] = useState(-1)
  useEffect(() => {
    if (!project) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; document.body.style.cursor = '' }
  }, [project, onClose])

  const boards = project?.boards ?? []
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="pcb-page"
          className="fixed inset-0 z-50 bg-[#0a0f18]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}
          role="dialog" aria-modal="true" aria-label={project.title}
        >
          <div className="absolute inset-0">
            <Canvas
              dpr={view.lite ? [1, 1.25] : [1, 1.75]}
              camera={{ fov: view.lite ? 46 : 38, near: 0.1, far: 80, position: [0, 3, 11] }}
              gl={{ antialias: !view.lite, toneMapping: THREE.ACESFilmicToneMapping }}
              onCreated={({ gl }) => { gl.toneMappingExposure = 1.3 }}
              onPointerMissed={() => setHot(-1)}
            >
              <color attach="background" args={['#0a0f18']} />
              <fog attach="fog" args={['#0a0f18', 18, 46]} />
              <ambientLight intensity={0.7} color="#9db4d2" />
              <hemisphereLight args={['#9db8d8', '#241c16', 1.0]} />
              <directionalLight position={[4, 9, 6]} intensity={1.6} color="#ffd8a6" />
              <spotLight position={[0, 8, 4]} angle={0.8} penumbra={0.8} intensity={110} color="#cfe6ff" distance={24} />
              <Environment resolution={128} frames={1} environmentIntensity={0.9}>
                <Lightformer form="rect" intensity={2.2} color="#ffd9a8" position={[0, 6, -4]} scale={[14, 2, 1]} />
                <Lightformer form="rect" intensity={1.4} color="#7ec8ec" position={[-8, 3, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
                <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[6, 5, 4]} scale={4} />
              </Environment>
              <Camera count={boards.length} />
              <Room />
              <Suspense fallback={null}>
                {boards.map((b, n) => (
                  <BoardPedestal key={b.id} n={n} board={b} x={(n - (boards.length - 1) / 2) * GAP} hot={hot === n} onHover={(h) => setHot(h ? n : -1)} onOpen={() => onOpenBoard(n)} />
                ))}
              </Suspense>
            </Canvas>
          </div>
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(10,15,24,.78)_0%,rgba(10,15,24,.25)_45%,transparent_70%)] max-md:bg-[linear-gradient(180deg,rgba(10,15,24,.85)_0%,rgba(10,15,24,.2)_55%,transparent_80%)]" />

          {/* top bar, same look as the site nav */}
          <div className="absolute inset-x-0 top-0 z-10 px-4 pt-4 sm:px-6">
            <div className="glass mx-auto flex max-w-[1400px] items-center justify-between rounded-xl px-5 py-3">
              <span className="font-mono text-sm font-medium tracking-wide text-white">{profile.fullName}</span>
              <button onClick={onClose} className="btn btn-ghost !px-3 !py-1.5 text-sm"><ArrowLeft size={14} /> Back to projects</button>
            </div>
          </div>

          {/* glass list panel, same as the Projects section */}
          <div className="pointer-events-none absolute inset-0 overflow-y-auto">
            <div className="mx-auto flex min-h-full max-w-[1400px] items-center px-4 pb-10 pt-28 sm:px-6">
              <motion.div className="glass pointer-events-auto w-full max-w-sm rounded-xl p-6 sm:p-7" initial={{ x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15, duration: 0.5 }}>
                <div className="label">Project 06</div>
                <h2 className="mt-3 text-3xl font-semibold text-white">{project.title}</h2>
                <p className="mt-2 text-sm text-slate-400">{project.description}</p>
                <div className="label mt-6">Boards ({boards.length})</div>
                <ul className="mt-2 divide-y divide-white/10">
                  {boards.map((b, n) => (
                    <li key={b.id}>
                      <button
                        className="group flex w-full items-center gap-3 py-3 text-left"
                        onMouseEnter={() => setHot(n)} onMouseLeave={() => setHot(-1)}
                        onFocus={() => setHot(n)} onBlur={() => setHot(-1)}
                        onClick={() => onOpenBoard(n)}
                      >
                        <span className="font-mono text-xs text-cyan2">{String(n + 1).padStart(2, '0')}</span>
                        <span className="flex-1 text-[15px] text-slate-200 transition group-hover:text-white">{b.title}</span>
                        <ArrowRight size={15} className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-cyan2" />
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-slate-500">Select a board on the display or in the list to open it. More boards will appear here.</p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
