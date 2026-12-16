import { Component, lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { view, orb, detectLite, hasWebGL } from './lib/state'
import { Fallback, Footer, Loader, Nav, OrbitBar } from './components/Chrome'
import { About, Contact, Home, Projects, Skills, useScrollProgress } from './components/Sections'
import ProjectDetail from './components/ProjectDetail'
import PcbPage from './components/PcbPage'
import { projects } from './data/profile'

const Workshop = lazy(() => import('./scenes/Workshop'))

class Boundary extends Component<{ children: React.ReactNode; fallback: React.ReactNode }, { err: boolean }> {
  state = { err: false }
  static getDerivedStateFromError() { return { err: true } }
  render() { return this.state.err ? this.props.fallback : this.props.children }
}

export default function App() {
  const [webgl] = useState(hasWebGL)
  const [lite] = useState(() => { const l = detectLite(); view.lite = l; return l })
  const [ready, setReady] = useState(false)
  const [sel, setSel] = useState(-1)
  const [board, setBoard] = useState(-1)
  useScrollProgress()

  useEffect(() => { const t = setTimeout(() => setReady(true), 1800); return () => clearTimeout(t) }, [])
  const open = useCallback((i: number) => { view.selected = i; view.paused = true; view.focus = -1; setSel(i) }, [])
  const [orbit, setOrbit] = useState(false)
  const toggleOrbit = useCallback(() => setOrbit((o) => !o), [])
  useEffect(() => {
    view.orbit = orbit
    document.body.classList.toggle('orbiting', orbit)
    document.body.style.overflow = orbit ? 'hidden' : ''
    if (!orbit) { orb.yaw = Math.round(orb.yaw / (2 * Math.PI)) * 2 * Math.PI; orb.pitch = 0; orb.zoom = 1 }
    const k = (e: KeyboardEvent) => e.key === 'Escape' && orbit && setOrbit(false)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [orbit])
  const close = useCallback(() => { view.selected = -1; view.paused = false; setSel(-1); setBoard(-1) }, [])
  const backToBoards = useCallback(() => setBoard(-1), [])
  const coll = sel >= 0 ? projects[sel].boards : undefined

  return (
    <>
      <Loader done={ready} />
      {webgl ? (
        <Boundary fallback={<Fallback />}>
          <Suspense fallback={null}><Workshop lite={lite} paused={sel >= 0} onSelect={open} /></Suspense>
        </Boundary>
      ) : <Fallback />}
      {/* subtle vignette so text stays readable over the 3D scene */}
      <div className={`pointer-events-none fixed inset-0 z-[1] transition-opacity duration-500 ${orbit ? 'opacity-0' : ''} bg-[linear-gradient(90deg,rgba(10,15,24,.78)_0%,rgba(10,15,24,.25)_45%,transparent_70%)] max-md:bg-[linear-gradient(180deg,rgba(10,15,24,.85)_0%,rgba(10,15,24,.2)_55%,transparent_80%)]`} />
      <Nav orbit={orbit} onOrbit={toggleOrbit} />
      {orbit && <OrbitBar onReset={() => setOrbit(false)} />}
      <main className={`transition-opacity duration-500 ${orbit ? 'pointer-events-none opacity-0' : ''}`}>
        <Home />
        <About />
        <Projects onSelect={open} />
        <Skills />
        <Contact />
      </main>
      <Footer />
      <PcbPage project={coll && board < 0 ? projects[sel] : null} onClose={close} onOpenBoard={setBoard} />
      {coll ? (
        <ProjectDetail project={board >= 0 ? coll[board] : null} label={`Board ${String(board + 1).padStart(2, '0')}`} onClose={backToBoards} />
      ) : (
        <ProjectDetail project={sel >= 0 ? projects[sel] : null} label={`Project ${String(sel + 1).padStart(2, '0')}`} onClose={close} />
      )}
    </>
  )
}


