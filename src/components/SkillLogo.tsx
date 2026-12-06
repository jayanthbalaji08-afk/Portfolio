import { logoFor } from '../data/logos'

export function SkillLogo({ name, size = 18 }: { name: string; size?: number }) {
  const l = logoFor(name)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0"
      fill={l.kind === 'fill' ? l.color : 'none'} stroke={l.kind === 'stroke' ? l.color : 'none'}
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={l.d} />
    </svg>
  )
}
