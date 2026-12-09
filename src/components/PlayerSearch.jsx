import { useMemo, useRef, useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { useDebounced } from './ui'
import PlayerAvatar from './PlayerAvatar'
import { num } from '../lib/format'

export default function PlayerSearch({ players, onSelect, manifest, teams, placeholder = 'Player search karein… (e.g. Kohli, Bumrah)', autoFocus }) {
  const [q, setQ] = useState(''); const [open, setOpen] = useState(false); const [hi, setHi] = useState(0)
  const dq = useDebounced(q, 80); const box = useRef(null); const listId = useMemo(() => 'pl' + Math.random().toString(36).slice(2), [])
  const results = useMemo(() => {
    if (!players) return []
    const s = dq.trim().toLowerCase()
    if (!s) return players.slice(0, 12)
    const parts = s.split(/\s+/)
    return players.filter((p) => { const n = p.n.toLowerCase(); return parts.every((w) => n.includes(w)) }).slice(0, 40)
  }, [players, dq])
  useEffect(() => setHi(0), [dq])
  useEffect(() => {
    const f = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', f); return () => document.removeEventListener('pointerdown', f)
  }, [])
  const pick = (p) => { onSelect(p); setQ(''); setOpen(false) }
  return (
    <div ref={box} className="relative w-full">
      <div className="glass flex min-h-12 items-center gap-2 rounded-2xl px-3 focus-within:border-gold-400/60">
        <Search className="size-4 shrink-0 text-gold-400" aria-hidden />
        <input value={q} autoFocus={autoFocus} onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, results.length - 1)) }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)) }
            else if (e.key === 'Enter' && results[hi]) pick(results[hi])
            else if (e.key === 'Escape') setOpen(false)
          }}
          role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
          placeholder={placeholder} className="h-12 w-full bg-transparent text-[16px] text-white placeholder:text-slate-500 focus:outline-none" />
        {q && <button onClick={() => setQ('')} aria-label="Clear" className="grid size-9 place-items-center rounded-full text-slate-400 hover:text-white"><X className="size-4" /></button>}
      </div>
      {open && results.length > 0 && (
        <ul id={listId} role="listbox" className="thin-scroll absolute z-40 mt-2 max-h-[min(60vh,26rem)] w-full overflow-auto rounded-2xl border border-white/10 bg-ink-900/95 p-1.5 shadow-2xl backdrop-blur-xl">
          {results.map((p, i) => (
            <li key={p.s} role="option" aria-selected={i === hi}>
              <button onMouseEnter={() => setHi(i)} onClick={() => pick(p)}
                className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left ${i === hi ? 'bg-white/[0.07]' : ''}`}>
                <PlayerAvatar player={p} manifest={manifest} teams={teams} className="size-9 text-xs" ring={false} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-white">{p.n}</span>
                  <span className="block truncate text-xs text-slate-400">{p.r} · {p.t} · {p.fs}–{p.ls}</span>
                </span>
                <span className="text-right text-xs text-slate-400">
                  {p.bat && <span className="block">{num(p.bat.runs)} runs</span>}
                  {p.bowl && p.bowl.wk > 0 && <span className="block">{p.bowl.wk} wkts</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
