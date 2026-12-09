import { useEffect, useRef, useState } from 'react'
import { animate, motion } from 'motion/react'
import { num } from '../lib/format'

export function Card({ className = '', children, glow, ...p }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
      className={`glass relative rounded-2xl p-4 sm:p-5 3xl:p-7 ${className}`}
      style={glow ? { boxShadow: `0 0 0 1px ${glow}33 inset, 0 30px 60px -30px ${glow}66` } : undefined} {...p}>
      {children}
    </motion.section>
  )
}

export function Title({ icon: Icon, children, hint, right }) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3 3xl:mb-5">
      <div className="min-w-0">
        <h3 className="flex items-center gap-2 font-display text-base font-semibold tracking-wide text-white sm:text-lg 3xl:text-2xl">
          {Icon && <Icon className="size-[1.1em] shrink-0 text-gold-400" aria-hidden />}<span className="truncate">{children}</span>
        </h3>
        {hint && <p className="mt-0.5 text-xs text-slate-400 3xl:text-sm">{hint}</p>}
      </div>
      {right}
    </div>
  )
}

export function CountUp({ value, decimals = 0, prefix = '', suffix = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    if (value === null || value === undefined || Number.isNaN(value)) { if (ref.current) ref.current.textContent = '–'; return }
    const fmt = (v) => prefix + (decimals ? Number(v).toFixed(decimals) : num(Math.round(v))) + suffix
    const c = animate(0, value, { duration: 1.1, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { if (ref.current) ref.current.textContent = fmt(v) } })
    return () => c.stop()
  }, [value, decimals, prefix, suffix])
  return <span ref={ref} className="tabular-nums" />
}

export function Kpi({ label, value, decimals, sub, icon: Icon, accent = '#f5b700', suffix }) {
  return (
    <div className="glass group relative overflow-hidden rounded-2xl p-3 sm:p-4 3xl:p-6">
      <div className="pointer-events-none absolute -right-6 -top-6 size-20 rounded-full opacity-25 blur-2xl transition-opacity group-hover:opacity-50" style={{ background: accent }} />
      <div className="flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.12em] text-slate-400">
        {Icon && <Icon className="size-3.5" style={{ color: accent }} aria-hidden />}{label}
      </div>
      <div className="mt-1 font-display text-2xl font-bold text-white sm:text-[1.75rem] 3xl:text-4xl">
        {typeof value === 'string' ? value : <CountUp value={value} decimals={decimals} suffix={suffix} />}
      </div>
      {sub && <div className="mt-0.5 truncate text-xs text-slate-400">{sub}</div>}
    </div>
  )
}

export function Chip({ active, children, onClick, color, className = '' }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-all sm:text-sm min-h-9
      ${active ? 'border-gold-400/70 bg-gold-500/15 text-gold-300 shadow-[0_0_20px_-6px_#f5b700]' : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'} ${className}`}
      style={active && color ? { borderColor: color, background: color + '26', color: '#fff', boxShadow: `0 0 22px -8px ${color}` } : undefined}>
      {children}
    </button>
  )
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" className="glass inline-flex rounded-full p-1">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors min-h-9 ${value === t.id ? 'text-ink-950' : 'text-slate-300 hover:text-white'}`}>
          {value === t.id && <motion.span layoutId={`tab-${tabs.map((x) => x.id).join('')}`} className="absolute inset-0 rounded-full bg-gradient-to-r from-gold-300 to-gold-500" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} />}
          <span className="relative">{t.label}</span>
        </button>
      ))}
    </div>
  )
}

export function TeamBadge({ team, teams, size = 'md', showName = false }) {
  const t = teams?.[team] || { code: team?.slice(0, 3).toUpperCase(), c1: '#64748b', c2: '#334155' }
  const s = size === 'sm' ? 'h-6 min-w-9 text-[0.65rem] px-1.5' : size === 'lg' ? 'h-10 min-w-14 text-sm px-2.5' : 'h-7 min-w-11 text-xs px-2'
  return (
    <span className="inline-flex items-center gap-2" title={team}>
      <span className={`inline-flex items-center justify-center rounded-md font-display font-bold tracking-wider text-white ${s}`}
        style={{ background: `linear-gradient(135deg, ${t.c1}, ${t.c2})`, boxShadow: `0 4px 14px -4px ${t.c1}` }}>{t.code}</span>
      {showName && <span className="truncate">{team}</span>}
    </span>
  )
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-2xl bg-white/[0.04] ${className}`} />
}

export function Bar({ value, max, color = '#f5b700' }) {
  const w = max ? Math.max(2, (value / max) * 100) : 0
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
      <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${color}88, ${color})` }}
        initial={{ width: 0 }} whileInView={{ width: `${w}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: 'easeOut' }} />
    </div>
  )
}

export function useDebounced(v, ms = 150) {
  const [d, set] = useState(v)
  useEffect(() => { const t = setTimeout(() => set(v), ms); return () => clearTimeout(t) }, [v, ms])
  return d
}

export function ErrorBox({ error }) {
  return <div className="glass rounded-2xl p-6 text-rose-300">Data load nahi ho paya: {String(error?.message || error)}. Page refresh karein.</div>
}
