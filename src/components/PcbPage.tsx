import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer, Sparkles } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import * as THREE from 'three'
import type { Project } from '../data/profile'
import RealBoard from '../scenes/RealBoard'
import { view } from '../lib/state'

/** One floating board: bobs, turns slowly, lifts and spins faster on hover, opens on click. */
function FloatingBoard({ x, hot, onHover, onOpen }: { x: number; hot: boolean; onHover: (h: boolean) => void; onOpen: () => void }) {
  const g = useRef<THREE.Group>(null!)
  const ring = useRef<THREE.MeshBasicMaterial>(null!)
  useFrame((_, dt) => {
    g.current.rotation.y += dt * (hot ? 1.1 : 0.35)
    const s = hot ? 1.1 : 1
    g.current.scale.setScalar(g.current.scale.x + (s - g.current.scale.x) * Math.min(1, dt * 6))
    ring.current.opacity += ((hot ? 0.9 : 0.35) - ring.current.opacity) * Math.min(1, dt * 8)
  })
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, -1.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.9, 1.96, 64]} />
        <meshBasicMaterial ref={ring} color="#5ac8e6" transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, -1.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.9, 64]} />
        <meshStandardMaterial color="#0e1522" roughness={0.5} metalness={0.5} />
      </mesh>
      <Float speed={1.6} floatIntensity={0.6} rotationIntensity={0.12} floatingRange={[-0.15, 0.25]}>
        <group
          ref={g}
          rotation={[0.35, 0, 0]}
          onPointerOver={(e) => { e.stopPropagation(); onHover(true); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { onHover(false); document.body.style.cursor = '' }}
          onClick={(e) => { e.stopPropagation(); onOpen() }}
        >
          <RealBoard />
        </group>
      </Float>
    </group>
  )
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
  const gap = 5
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="pcb-page"
          className="fixed inset-0 z-50 bg-[#070b13]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}
          role="dialog" aria-modal="true" aria-label={project.title}
        >
          {/* floating 3D boards */}
          <div className="absolute inset-0">
            <Canvas camera={{ fov: 36, position: [0, 1.2, 9.5] }} dpr={[1, 1.75]} gl={{ toneMapping: THREE.ACESFilmicToneMapping }} onPointerMissed={() => setHot(-1)}>
              <color attach="background" args={['#070b13']} />
              <fog attach="fog" args={['#070b13', 12, 26]} />
              <ambientLight intensity={0.6} />
              <directionalLight position={[3, 6, 4]} intensity={2} color="#ffd8a6" />
              <pointLight position={[-4, 1, 3]} intensity={30} color="#5ac8e6" />
              <Environment resolution={128} frames={1} environmentIntensity={0.5}>
                <Lightformer form="rect" intensity={2} color="#ffd9a8" position={[0, 6, -4]} scale={[14, 2, 1]} />
                <Lightformer form="rect" intensity={1.2} color="#7ec8ec" position={[-8, 3, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
              </Environment>
              <Sparkles count={50} scale={[16, 7, 8]} size={2} speed={0.25} color="#5ac8e6" opacity={0.6} />
              <group position={[view.lite ? 0 : 2.6, 0, 0]}>
                <Suspense fallback={null}>
                  {boards.map((b, n) => (
                    <FloatingBoard key={b.id} x={(n - (boards.length - 1) / 2) * gap} hot={hot === n} onHover={(h) => setHot(h ? n : -1)} onOpen={() => onOpenBoard(n)} />
                  ))}
                </Suspense>
              </group>
            </Canvas>
          </div>
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(7,11,19,.92)_0%,rgba(7,11,19,.55)_38%,transparent_65%)] max-md:bg-[linear-gradient(180deg,rgba(7,11,19,.92)_0%,rgba(7,11,19,.4)_50%,transparent_75%)]" />

          {/* text */}
          <div className="absolute inset-0 overflow-y-auto">
            <div className="mx-auto flex min-h-full max-w-[1400px] flex-col justify-center px-6 py-24 md:px-12">
              <motion.div className="max-w-[520px]" initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15, duration: 0.5 }}>
                <button onClick={onClose} className="btn btn-ghost mb-8 !px-3 !py-1.5 text-sm"><ArrowLeft size={14} /> Back to projects</button>
                <div className="label">Project 06</div>
                <h1 className="mt-2 text-4xl font-semibold leading-tight text-white md:text-5xl">{project.title}</h1>
                <p className="mt-2 text-base text-cyan2">{project.short}</p>
                <p className="mt-5 text-[15px] leading-relaxed text-slate-300">{project.description}</p>

                <div className="label mb-3 mt-9">Boards ({boards.length})</div>
                <div className="space-y-3">
                  {boards.map((b, n) => (
                    <button
                      key={b.id}
                      onClick={() => onOpenBoard(n)}
                      onMouseEnter={() => setHot(n)} onMouseLeave={() => setHot(-1)}
                      className="group flex w-full items-center gap-4 rounded-lg border border-white/10 bg-[#0a0f18]/70 p-3 text-left backdrop-blur transition hover:border-cyan2/60 hover:bg-cyan2/[0.07]"
                    >
                      {b.images[0] && <img src={b.images[0]} alt="" className="h-20 w-20 shrink-0 rounded object-cover" />}
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-xs text-cyan2">{String(n + 1).padStart(2, '0')}</div>
                        <div className="text-[15px] font-semibold leading-snug text-white">{b.title}</div>
                        <div className="mt-0.5 text-sm leading-snug text-slate-400">{b.short}</div>
                      </div>
                      <ChevronRight size={18} className="shrink-0 text-slate-500 transition group-hover:text-cyan2" />
                    </button>
                  ))}
                  <div className="flex h-14 items-center justify-center rounded-lg border border-dashed border-white/15 text-sm text-slate-500">More boards will be added here</div>
                </div>
                <p className="mt-5 text-xs text-slate-500">Click a board, or its card, to open it. Boards float on their own.</p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
