import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Menu, Minus, Plus, RotateCcw, Rotate3d, X } from 'lucide-react'
import { profile, sections, sectionLabels } from '../data/profile'
import { orb } from '../lib/state'

gsap.registerPlugin(ScrollTrigger)

export function Nav({ orbit, onOrbit }: { orbit: boolean; onOrbit: () => void }) {
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const triggers = sections.map((id, i) =>
      ScrollTrigger.create({ trigger: `#${id}`, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setActive(i) }),
    )
    const tween = gsap.to(bar.current, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })
    return () => { triggers.forEach((t) => t.kill()); tween.scrollTrigger?.kill(); tween.kill() }
  }, [])
  const go = (id: string) => { setOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="glass mx-auto mt-3 flex max-w-7xl items-center justify-between rounded-xl px-4 py-2.5 sm:mx-6 lg:mx-auto">
        <button onClick={() => go('home')} className="font-mono text-sm font-medium tracking-wider text-white" aria-label="Go to top">
          {profile.fullName}
        </button>
        <nav className="hidden gap-1 md:flex" aria-label="Primary">
          {sections.map((id, i) => (
            <button key={id} onClick={() => go(id)} aria-current={active === i ? 'page' : undefined}
              className={`rounded-md px-3.5 py-1.5 text-sm transition ${active === i ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}>
              {sectionLabels[i]}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={onOrbit} aria-pressed={orbit} className={`btn ${orbit ? 'btn-primary' : 'btn-ghost'} !py-1.5 !px-3`} title="Rotate the workshop 360°"><Rotate3d size={16} /><span className="hidden sm:inline">360° View</span></button>
          <button className="btn btn-ghost !p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      <div ref={bar} className="mx-auto mt-1 h-px max-w-7xl origin-left scale-x-0 bg-cyan2/70" />
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="glass mx-4 mt-2 flex flex-col rounded-xl p-2 md:hidden" aria-label="Mobile">
            {sections.map((id, i) => (
              <button key={id} onClick={() => go(id)} className={`rounded-md px-3 py-3 text-left text-sm ${active === i ? 'bg-white/10 text-white' : 'text-slate-300'}`}>{sectionLabels[i]}</button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export function Loader({ done }: { done: boolean }) {
  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#0a0f18]" exit={{ opacity: 0 }} transition={{ duration: 0.6 }} role="status" aria-label="Loading">
          <svg width="220" height="90" viewBox="0 0 220 90" fill="none" stroke="#5ac8e6" strokeWidth="2" strokeLinecap="round">
            {['M10 45 H70 L85 25 H135', 'M10 65 H60 L80 45 H110 L125 65 H210', 'M135 25 H175 L190 45 H210', 'M70 45 V15 H110'].map((d, i) => (
              <motion.path key={i} d={d} initial={{ pathLength: 0, opacity: 0.3 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 1.1, delay: i * 0.18, repeat: Infinity, repeatType: 'reverse', repeatDelay: 0.2 }} />
            ))}
            {[[10, 45], [10, 65], [210, 65], [210, 45], [110, 15]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" fill="#0a0f18" />)}
          </svg>
          <div className="label mt-6">Powering up workshop</div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Fallback() {
  return (
    <div className="fixed inset-0 -z-0 bg-[radial-gradient(ellipse_at_70%_30%,#13233a_0%,#0a0f18_60%)]" aria-hidden>
      <svg className="h-full w-full opacity-20" xmlns="http://www.w3.org/2000/svg">
        <defs><pattern id="g" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M0 24H18L24 18H48M24 0V18" stroke="#5ac8e6" fill="none" strokeWidth="1" /><circle cx="24" cy="18" r="2" fill="#5ac8e6" /></pattern></defs>
        <rect width="100%" height="100%" fill="url(#g)" />
      </svg>
      <div className="label absolute bottom-4 right-5 text-slate-500">3D view unavailable — WebGL not supported</div>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="relative z-10 px-5 pb-8 text-center font-mono text-[11px] tracking-wider text-slate-500">
      © {new Date().getFullYear()} {profile.fullName}
    </footer>
  )
}

export function OrbitBar({ onReset }: { onReset: () => void }) {
  const zoom = (f: number) => { orb.zoom = Math.max(0.35, Math.min(1.6, orb.zoom * f)) }
  return (
    <div className="glass fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-xl p-2">
      <span className="label hidden px-3 text-slate-400 sm:inline">Drag to rotate 360° · scroll to zoom</span>
      <button className="btn btn-ghost !p-2" onClick={() => zoom(0.8)} aria-label="Zoom in"><Plus size={16} /></button>
      <button className="btn btn-ghost !p-2" onClick={() => zoom(1.25)} aria-label="Zoom out"><Minus size={16} /></button>
      <button className="btn btn-primary" onClick={onReset}><RotateCcw size={15} /> Reset view</button>
    </div>
  )
}
