import { useEffect, useRef } from 'react'
import { animate, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { num } from '../lib/format'
import { useInView } from '../lib/hooks'

export function CountUp({ value, decimals = 0, suffix = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    if (value === null || value === undefined || !Number.isFinite(value)) { el.textContent = '–'; return }
    const fmt = (v) => (decimals ? Number(v).toFixed(decimals) : num(Math.round(v))) + suffix
    const c = animate(0, value, { duration: 1, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = fmt(v)) })
    return () => c.stop()
  }, [value, decimals, suffix])
  return <span ref={ref} />
}

export function Section({ kicker, title, insight, right, children, className = '' }) {
  return (
    <motion.section initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }} className={className}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-5">
        <div className="min-w-0 max-w-3xl">
          {kicker && <div className="label mb-1 flex items-center gap-2 text-orange-ipl"><span className="inline-block size-2 rounded-full bg-leather shadow-[0_0_10px_#d4262f]" />{kicker}</div>}
          <h2 className="font-display text-[1.9rem] font-bold uppercase leading-none tracking-wide text-white sm:text-[2.3rem]">{title}</h2>
          {insight && <p className="mt-2 text-[0.95rem] leading-relaxed text-slate-300">{insight}</p>}
        </div>
        {right}
      </div>
      {children}
    </motion.section>
  )
}

export function Stat({ label, value, decimals, suffix, sub, accent = '#ff7a1a', icon: Icon, big }) {
  return (
    <div className="scoreboard relative overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }} />
      <div className="label flex items-center gap-1.5" style={{ color: accent }}>{Icon && <Icon className="size-4" />}{label}</div>
      <div className={`digits mt-2 text-white ${big ? 'text-[2.8rem] sm:text-[3.4rem]' : 'text-[2.2rem] sm:text-[2.6rem]'}`}>
        {typeof value === 'string' ? value : <CountUp value={value} decimals={decimals} suffix={suffix} />}
      </div>
      {sub && <div className="mt-1 truncate text-xs text-slate-400">{sub}</div>}
    </div>
  )
}

export function Segmented({ options, value, onChange, size = 'md' }) {
  return (
    <div role="radiogroup" className="no-scrollbar inline-flex max-w-full overflow-x-auto rounded-full border border-white/10 bg-night-950/60 p-1">
      {options.map((o) => {
        const on = o.value === value
        return (
          <button key={o.value} role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            className={`relative shrink-0 rounded-full px-4 font-medium transition-colors ${size === 'sm' ? 'min-h-9 text-[0.8rem]' : 'min-h-10 text-sm'} ${on ? 'text-night-950' : 'text-slate-300 hover:text-white'}`}>
            {on && <motion.span layoutId={'seg' + options.map((x) => x.value).join('')} className="absolute inset-0 rounded-full bg-gradient-to-b from-[#ffb26b] to-orange-ipl shadow-[0_6px_20px_-6px_#ff7a1a]" transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }} />}
            <span className="relative flex items-center gap-1.5">{o.icon}{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Select({ label, value, onChange, children, className = '' }) {
  return (
    <label className={`group relative flex min-h-12 min-w-0 cursor-pointer flex-col justify-center rounded-xl border border-white/10 bg-night-950/70 pl-3.5 pr-9 transition-colors hover:border-orange-ipl/60 focus-within:border-orange-ipl ${className}`}>
      <span className="label text-[0.62rem] text-slate-400">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full cursor-pointer truncate bg-transparent pb-0.5 text-[16px] font-semibold text-white focus:outline-none sm:text-[0.95rem]">{children}</select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-orange-ipl" />
    </label>
  )
}

export function TeamChip({ team, size = 'md' }) {
  if (!team) return null
  const s = size === 'sm' ? 'h-6 px-2 text-[0.72rem]' : size === 'lg' ? 'h-9 px-3 text-base' : 'h-7 px-2.5 text-[0.8rem]'
  return <span className={`inline-flex shrink-0 items-center rounded-md font-display font-bold tracking-wider text-white ${s}`} title={team.name}
    style={{ background: `linear-gradient(135deg, ${team.c1}, ${team.c1}cc)`, boxShadow: `inset 0 -2px 0 ${team.c2}` }}>{team.code}</span>
}

export const Skeleton = ({ className = '' }) => <div className={`animate-pulse rounded-2xl bg-white/[0.05] ${className}`} />
export const ErrorBox = ({ error }) => <div className="panel p-6 text-rose-300">Could not load data: {String(error?.message || error)}. Please refresh the page.</div>

/** Progress bar that grows when scrolled into view (CSS transition, works on every device) */
export function GrowBar({ pct, color, className = 'h-1.5' }) {
  const [ref, seen] = useInView('0px')
  return (
    <span ref={ref} className={`block overflow-hidden rounded-full bg-white/[0.06] ${className}`}>
      <span className="block h-full rounded-full transition-[width] duration-[900ms] ease-out" style={{ width: seen ? `${Math.max(2, pct)}%` : '0%', background: color }} />
    </span>
  )
}
