import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, X, ArrowRight, CalendarRange, CalendarCheck, Layers } from 'lucide-react'
import { TrophyIcon } from './icons'
import { seasonLabel } from '../lib/agg'
import { useScreen } from '../lib/hooks'

const PRESETS = [
  { label: 'Last 3 seasons', years: [2020, 2021, 2022] },
  { label: 'Early era 2008–12', years: [2008, 2009, 2010, 2011, 2012] },
  { label: 'Middle era 2013–17', years: [2013, 2014, 2015, 2016, 2017] },
  { label: 'Modern era 2018–22', years: [2018, 2019, 2020, 2021, 2022] },
]

/**
 * Season picker – used as the welcome screen and from the "Seasons" button.
 * Modes: all seasons / single season / multiple seasons (any combination).
 */
export default function SeasonPicker({ open, intro, idx, current, onApply, onClose }) {
  const { touch } = useScreen()
  const init = () => (!current?.length ? 'all' : current.length === 1 ? 'single' : 'multi')
  const [mode, setMode] = useState(init)
  const [sel, setSel] = useState(current?.length ? current : [])
  useEffect(() => { if (open) { setMode(init()); setSel(current?.length ? current : []) } }, [open]) // eslint-disable-line
  useEffect(() => {
    if (!open) return
    const f = (e) => e.key === 'Escape' && !intro && onClose()
    addEventListener('keydown', f); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', f); document.body.style.overflow = '' }
  }, [open, intro, onClose])

  const champ = useMemo(() => Object.fromEntries(idx.summary.map((s) => [s.season, idx.teams[s.champion]])), [idx])
  const chosen = mode === 'all' ? idx.seasons : sel
  const valid = mode === 'all' || sel.length > 0
  const toggle = (y) => {
    if (mode === 'all') { setMode('single'); setSel([y]); return }
    if (mode === 'single') setSel([y])
    else setSel((s) => (s.includes(y) ? s.filter((x) => x !== y) : [...s, y].sort()))
  }
  const apply = () => valid && onApply(mode === 'all' || sel.length === idx.seasons.length ? [] : [...sel].sort())
  const summary = mode === 'all' ? 'All 15 seasons · 2008–2022' : sel.length ? `${seasonLabel(sel)} · ${sel.length} season${sel.length > 1 ? 's' : ''}` : mode === 'single' ? 'Tap a season' : 'Tap seasons to add them'

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] overflow-y-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Choose seasons">
          <div className="absolute inset-0 bg-night-950/85 backdrop-blur-xl" onClick={intro ? undefined : onClose} />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_30rem_at_50%_0%,#1f3fa866,transparent_70%),radial-gradient(30rem_20rem_at_80%_100%,#ff7a1a22,transparent_70%)]" />
          <motion.div initial={{ y: 40, rotateX: 12, opacity: 0 }} animate={{ y: 0, rotateX: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }} style={{ transformPerspective: 1200 }}
            className="pt-safe relative mx-auto my-0 flex min-h-dvh w-full max-w-5xl flex-col px-4 py-6 sm:my-8 sm:min-h-0 sm:rounded-[2rem] sm:border sm:border-white/10 sm:bg-night-900/80 sm:px-10 sm:py-10 sm:shadow-[0_40px_120px_-30px_#000] 3xl:max-w-7xl">
            {!intro && <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full border border-white/15 text-slate-300 hover:text-white sm:right-6 sm:top-6"><X className="size-5" /></button>}

            <div className="text-center">
              <div className="label text-orange-ipl">{intro ? 'Welcome to the IPL Analysis Dashboard' : 'Season selection'}</div>
              <h2 className="mt-2 font-display text-[2.6rem] font-extrabold uppercase leading-none text-white sm:text-[3.4rem]">Choose your seasons</h2>
              <p className="mx-auto mt-3 max-w-xl text-slate-300">Explore one season, a few seasons, or the full IPL history. Every number on the dashboard updates to match your choice.</p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 sm:mx-auto sm:w-full sm:max-w-2xl sm:gap-3">
              {[['all', 'All seasons', Layers], ['single', 'One season', CalendarCheck], ['multi', 'Multiple', CalendarRange]].map(([m, l, I]) => (
                <button key={m} onClick={() => { setMode(m); if (m === 'single' && sel.length > 1) setSel([sel[sel.length - 1]]) }} aria-pressed={mode === m}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl border px-2 text-sm font-semibold transition-all sm:flex-row sm:gap-2 sm:text-base ${mode === m ? 'border-orange-ipl bg-gradient-to-b from-orange-ipl/25 to-orange-ipl/5 text-white shadow-[0_10px_30px_-12px_#ff7a1a]' : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/30'}`}>
                  <I className={`size-5 ${mode === m ? 'text-orange-ipl' : ''}`} />{l}
                </button>
              ))}
            </div>

            {mode === 'multi' && (
              <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
                {PRESETS.map((p) => {
                  const on = p.years.length === sel.length && p.years.every((y) => sel.includes(y))
                  return <button key={p.label} onClick={() => setSel(p.years)} className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium ${on ? 'border-gold bg-gold/15 text-gold' : 'border-white/10 text-slate-300 hover:border-white/30'}`}>{p.label}</button>
                })}
                {sel.length > 0 && <button onClick={() => setSel([])} className="min-h-10 shrink-0 rounded-full px-4 text-sm font-medium text-slate-400 hover:text-white">Clear</button>}
              </div>
            )}

            {/* 3D season tiles */}
            <div className="mt-6 grid grid-cols-3 gap-2.5 xs:gap-3 sm:grid-cols-5 sm:gap-4" style={{ perspective: 1000 }}>
              {idx.seasons.map((y, i) => {
                const on = chosen.includes(y); const t = champ[y]
                return (
                  <motion.button key={y} onClick={() => toggle(y)} aria-pressed={on}
                    initial={{ rotateX: -80, opacity: 0, y: 20 }} animate={{ rotateX: 0, opacity: 1, y: 0, z: on && mode !== 'all' ? 30 : 0 }}
                    transition={{ delay: 0.05 + i * 0.018, type: 'spring', stiffness: 260, damping: 22 }}
                    whileHover={touch ? undefined : { rotateX: 8, rotateY: -8, z: 40 }} style={{ transformStyle: 'preserve-3d' }}
                    className={`relative flex aspect-[4/3] flex-col items-center justify-center overflow-hidden rounded-2xl border text-center transition-colors sm:aspect-[5/4] ${on ? 'border-gold/80' : 'border-white/10 opacity-70 hover:opacity-100'}`}>
                    <span className="absolute inset-0" style={{ background: on ? `linear-gradient(160deg, ${t.c1}, #0b1b55 80%)` : 'linear-gradient(160deg, #13277a, #06103a)' }} />
                    <span className="absolute inset-0 opacity-15" style={{ backgroundImage: 'repeating-linear-gradient(115deg, #fff 0 2px, transparent 2px 14px)' }} />
                    {on && <span className="absolute inset-0 shadow-[inset_0_0_30px_#f8c54855]" />}
                    <TrophyIcon className={`relative size-6 sm:size-7 ${on ? 'text-gold drop-shadow-[0_0_8px_#f8c548]' : 'text-slate-500'}`} />
                    <span className="digits relative mt-1 text-[1.9rem] text-white sm:text-[2.4rem]">{y}</span>
                    <span className="relative mt-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-200/80">{t.code} champions</span>
                    {on && mode !== 'all' && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-gold text-night-950"><Check className="size-4" strokeWidth={3} /></span>}
                  </motion.button>
                )
              })}
            </div>

            <div className="pb-safe sticky bottom-0 -mx-4 mt-6 flex flex-col items-center gap-3 border-t border-white/10 bg-night-950/90 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:flex-row sm:justify-between sm:border-0 sm:bg-transparent sm:p-0">
              <div className="text-center sm:text-left"><div className="label text-slate-400">Your selection</div><div className="font-display text-xl font-bold uppercase text-white">{summary}</div></div>
              <button onClick={apply} disabled={!valid}
                className="flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#ffa45c] to-orange-ipl px-8 py-3.5 text-lg font-bold text-night-950 shadow-[0_12px_30px_-10px_#ff7a1a] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto">
                Show dashboard <ArrowRight className="size-5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
