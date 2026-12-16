import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bounds, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ChevronRight, ExternalLink, FileText, X, ImageIcon } from 'lucide-react'
import { Github } from './icons'
import * as THREE from 'three'
import { projects, type Project } from '../data/profile'
import { projectModels } from '../scenes/models'

function Glb({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} />
}

/** Uses /models/<id>.glb when present, else the procedural model. */
function Model({ id }: { id: string }) {
  const [glb, setGlb] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    const url = `${import.meta.env.BASE_URL}models/${id}.glb`
    fetch(url, { method: 'HEAD' })
      .then((r) => { if (live && r.ok && !(r.headers.get('content-type') || '').includes('text/html')) setGlb(url) })
      .catch(() => {})
    return () => { live = false }
  }, [id])
  const Proc = projectModels[id]
  return glb ? <Glb url={glb} /> : <Proc />
}

function Field({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return (
    <div>
      <div className="label mb-2">{title}</div>
      {items.length ? (
        <div className="flex flex-wrap gap-2">{items.map((t) => <span key={t} className="chip">{t}</span>)}</div>
      ) : (
        <p className="text-sm text-slate-500">{empty}</p>
      )}
    </div>
  )
}

function LinkBtn({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return href ? (
    <a className="btn btn-ghost" href={href} target="_blank" rel="noreferrer">{icon}{children}<ExternalLink size={13} /></a>
  ) : (
    <span className="btn btn-ghost" aria-disabled="true" title="Link not added yet — set it in src/data/profile.ts">{icon}{children}</span>
  )
}

export default function ProjectDetail({ index, onClose }: { index: number; onClose: () => void }) {
  const pr = index >= 0 ? projects[index] : null
  const [bi, setBi] = useState<number | null>(null)
  useEffect(() => { setBi(null) }, [index])
  const cur = (pr && pr.boards && bi !== null ? pr.boards[bi] : pr) as Project
  useEffect(() => {
    if (!pr) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [pr, onClose])

  return (
    <AnimatePresence>
      {pr && (
        <motion.div
          key={pr.id}
          className="fixed inset-0 z-50 flex flex-col bg-[#070b13]/95 backdrop-blur-md md:flex-row"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
          role="dialog" aria-modal="true" aria-label={pr.title}
        >
          <div className="relative h-[42vh] shrink-0 md:h-full md:flex-1">
            <Canvas camera={{ fov: 38, position: [3.2, 2.4, 4.2] }} dpr={[1, 1.75]} shadows gl={{ toneMapping: THREE.ACESFilmicToneMapping }}>
              <color attach="background" args={['#0a0f18']} />
              <ambientLight intensity={0.5} />
              <directionalLight position={[4, 6, 3]} intensity={2.2} color="#ffd8a6" castShadow />
              <Environment resolution={128} frames={1} environmentIntensity={0.6}>
                <Lightformer form="rect" intensity={2.2} color="#ffd9a8" position={[0, 6, -4]} scale={[14, 2, 1]} />
                <Lightformer form="rect" intensity={1.4} color="#7ec8ec" position={[-8, 3, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
              </Environment>
              <Suspense fallback={null}>
                <Bounds fit clip observe margin={1.5}><Model id={pr.id} /></Bounds>
              </Suspense>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><circleGeometry args={[6, 48]} /><meshStandardMaterial color="#10192a" roughness={0.5} metalness={0.4} /></mesh>
              <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={1.5} maxDistance={9} maxPolarAngle={Math.PI / 2.05} autoRotate autoRotateSpeed={0.8} />
            </Canvas>
            <div className="label pointer-events-none absolute bottom-3 left-4 text-slate-400">Drag to rotate · scroll to zoom</div>
          </div>

          <motion.div className="glass flex-1 overflow-y-auto border-0 border-t p-6 md:max-w-[520px] md:border-l md:border-t-0 md:p-9"
            initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.4 }}>
            <button onClick={onClose} aria-label="Close project" className="btn btn-ghost !p-2 absolute right-4 top-4 z-10"><X size={18} /></button>
            {pr!.boards && bi !== null && (
              <button onClick={() => setBi(null)} className="btn btn-ghost mb-4 !px-3 !py-1.5 text-sm"><ArrowLeft size={14} /> All boards</button>
            )}
            <div className="label">{pr!.boards && bi !== null ? `Board ${String(bi + 1).padStart(2, '0')}` : `Project ${String(index + 1).padStart(2, '0')}`}</div>
            <h2 className="mt-2 text-2xl font-semibold leading-tight text-white md:text-3xl">{cur.title}</h2>
            <p className="mt-1 text-sm text-cyan2">{cur.short}</p>
            <p className="mt-5 text-[15px] leading-relaxed text-slate-300">{cur.description}</p>
            {cur.role && (
              <div className="mt-6 rounded-lg border border-cyan2/40 bg-cyan2/[0.06] p-4">
                <div className="label mb-1.5">My role</div>
                <p className="text-[15px] leading-relaxed text-slate-100">{cur.role}</p>
              </div>
            )}
            {pr!.boards && bi === null && (
              <div className="mt-7">
                <div className="label mb-3">Boards ({pr!.boards.length})</div>
                <div className="space-y-3">
                  {pr!.boards.map((b, n) => (
                    <button key={b.id} onClick={() => setBi(n)} className="group flex w-full gap-4 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-cyan2/60 hover:bg-cyan2/[0.06]">
                      {b.images[0] && <img src={b.images[0]} alt={b.title} className="h-24 w-24 shrink-0 rounded object-cover" />}
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-xs text-cyan2">{String(n + 1).padStart(2, '0')}</div>
                        <div className="text-[15px] font-semibold leading-snug text-white">{b.title}</div>
                        <div className="mt-1 text-sm leading-snug text-slate-400">{b.short}</div>
                      </div>
                      <ChevronRight size={18} className="mt-1 shrink-0 text-slate-500 transition group-hover:text-cyan2" />
                    </button>
                  ))}
                  <div className="flex h-16 items-center justify-center rounded-lg border border-dashed border-white/15 text-sm text-slate-500">More boards will be added here</div>
                </div>
              </div>
            )}
            <div className={`mt-7 space-y-6 ${pr!.boards && bi === null ? 'hidden' : ''}`}>
              {(cur.tech.length > 0 || !cur.hideMedia) && <Field title="Technologies" items={cur.tech} empty="To be added." />}
              {(cur.hardware.length > 0 || !cur.hideMedia) && <Field title="Hardware components" items={cur.hardware} empty="To be added." />}
              {cur.howItWorks && (
                <div>
                  <div className="label mb-2">How it works</div>
                  <ol className="space-y-1.5 text-[15px] text-slate-300">{cur.howItWorks.map((f, n) => <li key={f} className="flex gap-3"><span className="font-mono text-xs leading-6 text-cyan2">{String(n + 1).padStart(2, '0')}</span>{f}</li>)}</ol>
                </div>
              )}
              {cur.features && (
                <div>
                  <div className="label mb-2">Key features</div>
                  <ul className="space-y-1.5 text-[15px] text-slate-300">{cur.features.map((f) => <li key={f} className="flex gap-2"><span className="text-cyan2">▸</span>{f}</li>)}</ul>
                </div>
              )}
              {(!cur.hideMedia || cur.images.length > 0) && <div>
                <div className="label mb-2">Project images</div>
                {cur.images.length ? (
                  <div className="grid grid-cols-2 gap-2">{cur.images.map((s) => <img key={s} src={s} alt={cur.title} loading="lazy" className="rounded border border-white/10" />)}</div>
                ) : (
                  <div className="flex h-24 items-center justify-center gap-2 rounded border border-dashed border-white/15 text-sm text-slate-500"><ImageIcon size={16} /> Images to be added</div>
                )}
              </div>}
              {(!cur.hideMedia || cur.github) && <div className="flex flex-wrap gap-3 pt-1">
                <LinkBtn href={cur.github} icon={<Github size={15} />}>GitHub repository</LinkBtn>
                {!cur.hideMedia && <LinkBtn href={cur.docs} icon={<FileText size={15} />}>Documentation</LinkBtn>}
              </div>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

