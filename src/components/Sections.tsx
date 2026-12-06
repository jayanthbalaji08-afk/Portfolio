import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Github, Linkedin } from './icons'
import { ArrowRight, Download, Mail, Send, Cpu, GraduationCap, Building2 } from 'lucide-react'
import { profile, projects, skillGroups } from '../data/profile'
import { view } from '../lib/state'
import { SkillLogo } from './SkillLogo'
import CircuitBG from './CircuitBG'

const rise = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.3 }, transition: { duration: 0.6, ease: 'easeOut' as const } }

function Wrap({ id, children, className = '' }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative z-10 flex min-h-screen items-center px-5 py-24 max-md:items-start max-md:pt-28 sm:px-10 lg:px-16 ${className}`}>
      <div className="mx-auto w-full max-w-7xl">{children}</div>
    </section>
  )
}

export function Home() {
  const [toast, setToast] = useState('')
  const download = async (e: React.MouseEvent) => {
    e.preventDefault()
    try {
      const r = await fetch(profile.resume, { method: 'HEAD' })
      if (r.ok && !(r.headers.get('content-type') || '').includes('text/html')) {
        const a = document.createElement('a')
        a.href = profile.resume
        a.download = 'Jayanth_Balaji_Resume.pdf'
        a.click()
        return
      }
    } catch { /* fall through */ }
    setToast('Resume not found — place resume.pdf in /public')
    setTimeout(() => setToast(''), 3500)
  }
  return (
    <Wrap id="home">
      <div className="max-w-xl">
        <motion.div {...rise} className="label">Electronics Engineering Workshop</motion.div>
        <motion.h1 {...rise} transition={{ ...rise.transition, delay: 0.08 }} className="mt-4 text-5xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
          JAYANTH<br />BALAJI
        </motion.h1>
        <motion.p {...rise} transition={{ ...rise.transition, delay: 0.16 }} className="mt-4 text-lg text-cyan2">{profile.role}</motion.p>
        <motion.p {...rise} transition={{ ...rise.transition, delay: 0.24 }} className="mt-5 max-w-md text-[15px] leading-relaxed text-slate-300">{profile.intro}</motion.p>
        <motion.div {...rise} transition={{ ...rise.transition, delay: 0.32 }} className="mt-8 flex flex-wrap gap-3">
          <a href="#projects" className="btn btn-primary">Explore Projects <ArrowRight size={16} /></a>
          <a href={profile.resume} onClick={download} className="btn btn-ghost"><Download size={16} /> Download Resume</a>
        </motion.div>
        {toast && <div className="glass label mt-4 inline-block rounded px-3 py-2" role="status" style={{ color: '#e8a95b' }}>{toast}</div>}
      </div>
      <div className="label absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-slate-500 sm:block">Scroll to explore</div>
    </Wrap>
  )
}

export function About() {
  const rows = [
    { icon: <Cpu size={16} />, k: 'Name', v: profile.fullName },
    { icon: <GraduationCap size={16} />, k: 'Degree', v: profile.degree },
    { icon: <Building2 size={16} />, k: 'Institution', v: profile.institution },
  ]
  return (
    <Wrap id="about">
      <motion.div {...rise} className="glass max-w-lg rounded-xl p-7 sm:p-9">
        <div className="label">02 — About</div>
        <h2 className="mt-3 text-3xl font-semibold text-white">Engineering workspace</h2>
        <dl className="mt-6 divide-y divide-white/10">
          {rows.map((r) => (
            <div key={r.k} className="flex gap-4 py-3.5">
              <dt className="flex w-32 shrink-0 items-center gap-2 text-sm text-slate-400">{r.icon}{r.k}</dt>
              <dd className="text-[15px] text-slate-100">{r.v}</dd>
            </div>
          ))}
        </dl>
        <div className="label mt-6 mb-3">Areas of interest</div>
        <div className="flex flex-wrap gap-2">{profile.interests.map((t) => <span key={t} className="chip">{t}</span>)}</div>
      </motion.div>
    </Wrap>
  )
}

export function Projects({ onSelect }: { onSelect: (i: number) => void }) {
  return (
    <Wrap id="projects">
      <motion.div {...rise} className="glass max-w-sm rounded-xl p-6 sm:p-7">
        <div className="label">03 — Projects</div>
        <h2 className="mt-3 text-3xl font-semibold text-white">Engineering showcase</h2>
        <p className="mt-2 text-sm text-slate-400">Select a model on the display or a project below to open it.</p>
        <ul className="mt-5 divide-y divide-white/10">
          {projects.map((p, i) => (
            <li key={p.id}>
              <button
                className="group flex w-full items-center gap-3 py-3 text-left"
                onMouseEnter={() => (view.focus = i)}
                onMouseLeave={() => (view.focus = -1)}
                onFocus={() => (view.focus = i)}
                onBlur={() => (view.focus = -1)}
                onClick={() => onSelect(i)}
              >
                <span className="font-mono text-xs text-cyan2">{String(i + 1).padStart(2, '0')}</span>
                <span className="flex-1 text-[15px] text-slate-200 transition group-hover:text-white">{p.title}</span>
                <ArrowRight size={15} className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-cyan2" />
              </button>
            </li>
          ))}
        </ul>
      </motion.div>
    </Wrap>
  )
}

export function Skills() {
  return (
    <Wrap id="skills">
      <motion.div {...rise} className="glass max-w-sm rounded-xl p-6 sm:p-7">
        <div className="label">04 — Tech skills</div>
        <h2 className="mt-3 text-3xl font-semibold text-white">Electronics lab</h2>
        <div className="mt-5 space-y-5">
          {skillGroups.map((g) => (
            <div key={g.id}>
              <div className="text-base font-medium text-slate-100">{g.title}</div>
              <div className="mt-2 flex flex-wrap gap-2">{g.items.map((s) => <span key={s} className="chip inline-flex items-center gap-2 !text-[13px] !py-1.5 !px-2.5"><SkillLogo name={s} size={18} />{s}</span>)}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </Wrap>
  )
}

export function Contact() {
  const [f, setF] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('')
  const links = [
    { icon: <Mail size={16} />, label: 'Email', value: profile.email, href: profile.email ? `mailto:${profile.email}` : '' },
    { icon: <Linkedin size={16} />, label: 'LinkedIn', value: profile.linkedin, href: profile.linkedin },
    { icon: <Github size={16} />, label: 'GitHub', value: profile.github, href: profile.github },
  ]
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile.email) { setStatus('Email address not configured yet (src/data/profile.ts).'); return }
    const body = `${f.message}\n\n— ${f.name} (${f.email})`
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Portfolio enquiry from ' + f.name)}&body=${encodeURIComponent(body)}`
    setStatus('Opening your email app…')
  }
  const input = 'w-full rounded-md border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan2'
  return (
    <Wrap id="contact">
      <div className="absolute inset-0 -z-0 overflow-hidden opacity-60"><CircuitBG /></div>
      <motion.div {...rise} className="glass relative max-w-lg rounded-xl p-6 sm:p-8">
        <div className="label">05 — Contact</div>
        <h2 className="mt-3 text-3xl font-semibold text-white">Workshop terminal</h2>
        <ul className="mt-5 space-y-2">
          {links.map((l) => (
            <li key={l.label} className="flex items-center gap-3 text-sm">
              <span className="text-cyan2">{l.icon}</span>
              <span className="w-16 text-slate-400">{l.label}</span>
              {l.href ? <a className="truncate text-cyan2 underline underline-offset-4 hover:text-white" href={l.href} target="_blank" rel="noreferrer">{l.value.replace(/^https?:\/\//, '')}</a>
                : <span className="text-slate-500">not added yet</span>}
            </li>
          ))}
        </ul>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <input required className={input} placeholder="Name" aria-label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <input required type="email" className={input} placeholder="Email" aria-label="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          </div>
          <textarea required rows={4} className={input} placeholder="Message" aria-label="Message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          <div className="flex items-center gap-3">
            <button className="btn btn-primary" type="submit"><Send size={15} /> Send message</button>
            {status && <span role="status" className="text-xs text-slate-400">{status}</span>}
          </div>
        </form>
      </motion.div>
    </Wrap>
  )
}

export function useScrollProgress() {
  const tops = useRef<number[]>([])
  useEffect(() => {
    const ids = ['home', 'about', 'projects', 'skills', 'contact']
    const measure = () => { tops.current = ids.map((id) => document.getElementById(id)?.offsetTop ?? 0) }
    const onScroll = () => {
      const t = tops.current, y = window.scrollY
      if (t.length < 5) return
      let i = 0
      for (let k = 0; k < 4; k++) if (y >= t[k]) i = k
      const span = t[i + 1] - t[i]
      view.p = Math.min(4, i + Math.max(0, Math.min(1, (y - t[i]) / span)))
    }
    measure(); onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', () => { measure(); onScroll() })
    const iv = setTimeout(measure, 800)
    return () => { window.removeEventListener('scroll', onScroll); clearTimeout(iv) }
  }, [])
}


