import { useEffect, useId, useRef, useState } from 'react'
import { animate, motion, AnimatePresence } from 'motion/react'
import { ChevronDown, Check } from 'lucide-react'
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

/**
 * Dark, fully custom dropdown (replaces the native <select>, whose option list
 * renders white-on-white on some Windows browsers). Keyboard accessible:
 * Enter/Space/↓ opens, ↑/↓ move, Enter selects, Esc closes, typing jumps to an item.
 * options: [{ value, label, group?, swatch? }]
 */
export function Dropdown({ label, value, onChange, options, className = '', icon: Icon }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const wrap = useRef(null), list = useRef(null), btn = useRef(null), typed = useRef({ s: '', t: 0 })
  const id = useId()
  const cur = options.find((o) => String(o.value) === String(value)) || options[0]
  useEffect(() => {
    if (!open) return
    const f = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', f); return () => document.removeEventListener('pointerdown', f)
  }, [open])
  useEffect(() => {
    if (!open || !list.current) return
    const el = list.current.querySelector(`[data-i="${active}"]`)
    if (el) { const L = list.current; if (el.offsetTop < L.scrollTop) L.scrollTop = el.offsetTop - 8; else if (el.offsetTop + el.offsetHeight > L.scrollTop + L.clientHeight) L.scrollTop = el.offsetTop + el.offsetHeight - L.clientHeight + 8 }
  }, [active, open])
  const openList = () => { setActive(Math.max(0, options.indexOf(cur))); setOpen(true) }
  const pick = (o) => { onChange(o.value); setOpen(false); btn.current?.focus() }
  const onKey = (e) => {
    if (!open) { if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); openList() } return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, options.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0) }
    else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(options[active]) }
    else if (e.key === 'Escape') { e.preventDefault(); setOpen(false) }
    else if (e.key === 'Tab') setOpen(false)
    else if (e.key.length === 1) {
      const now = Date.now(); typed.current.s = (now - typed.current.t > 700 ? '' : typed.current.s) + e.key.toLowerCase(); typed.current.t = now
      const k = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.s)); if (k >= 0) setActive(k)
    }
  }
  let lastGroup = null
  return (
    <div ref={wrap} className={`relative min-w-0 ${className}`}>
      <button ref={btn} type="button" onClick={() => (open ? setOpen(false) : openList())} onKeyDown={onKey}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-activedescendant={open ? `${id}-${active}` : undefined}
        className={`flex min-h-12 w-full min-w-0 flex-col justify-center rounded-xl border bg-night-950/70 pl-3.5 pr-9 text-left transition-colors ${open ? 'border-orange-ipl' : 'border-white/10 hover:border-orange-ipl/60'}`}>
        <span className="label flex items-center gap-1.5 text-[0.62rem] text-slate-400">{Icon && <Icon className="size-3 text-orange-ipl" />}{label}</span>
        <span className="flex min-w-0 items-center gap-2 pb-0.5 text-[16px] font-semibold text-white sm:text-[0.95rem]">
          {cur?.swatch && <span className="size-2.5 shrink-0 rounded-full" style={{ background: cur.swatch }} />}<span className="truncate">{cur?.label}</span>
        </span>
        <ChevronDown className={`pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-orange-ipl transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul ref={list} id={id} role="listbox" aria-label={label} tabIndex={-1}
            initial={{ opacity: 0, y: -6, rotateX: -12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}
            style={{ transformOrigin: 'top', transformPerspective: 800 }}
            className="thin-scroll absolute left-0 z-50 mt-2 max-h-[min(22rem,60vh)] w-full min-w-[15rem] overflow-y-auto rounded-2xl border border-white/12 bg-night-900 p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)] ring-1 ring-black/40">
            {options.map((o, i) => {
              const head = o.group && o.group !== lastGroup ? (lastGroup = o.group) : null
              const sel = String(o.value) === String(value)
              return (
                <li key={String(o.value)} role="presentation">
                  {head && <div className="label px-3 pb-1 pt-3 text-[0.62rem] text-slate-500">{head}</div>}
                  <div id={`${id}-${i}`} data-i={i} role="option" aria-selected={sel} onPointerEnter={() => setActive(i)} onClick={() => pick(o)}
                    className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-[0.95rem] ${i === active ? 'bg-orange-ipl/15 text-white' : 'text-slate-200'} ${sel ? 'font-semibold' : ''}`}>
                    {o.swatch && <span className="size-3 shrink-0 rounded-full ring-2 ring-white/10" style={{ background: o.swatch }} />}
                    <span className="flex-1 truncate">{o.label}</span>
                    {sel && <Check className="size-4 shrink-0 text-orange-ipl" />}
                  </div>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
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
