import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useApp } from '../App'
import { setFilter } from '../lib/hooks'
import { aggregatePlayers, seasonLabel } from '../lib/agg'
import { num, dec } from '../lib/format'
import { FilterBar } from '../components/Layout'
import { Section, Segmented, Select } from '../components/ui'
import { BatIcon, BallIcon, GlovesIcon, AllRoundIcon } from '../components/icons'
import PlayerCard from '../components/PlayerCard'

const ROLES = [
  { value: 'all', label: 'All' }, { value: 'Batter', label: 'Batters', icon: <BatIcon className="size-4" /> }, { value: 'Bowler', label: 'Bowlers', icon: <BallIcon className="size-4" /> },
  { value: 'All-rounder', label: 'All-rounders', icon: <AllRoundIcon className="size-4" /> }, { value: 'Wicketkeeper', label: 'Keepers', icon: <GlovesIcon className="size-4" /> },
]
// [id, label, value(a), higherIsBetter, qualifies(a, seasonFiltered), cardStats(a)]
const SORTS = {
  runs: ['Most runs', (a) => a.runs, true, (a) => a.inn > 0, (a) => [['Runs', num(a.runs)], ['Strike rate', dec(a.sr, 1)]]],
  wk: ['Most wickets', (a) => a.wk, true, (a) => a.binn > 0, (a) => [['Wickets', a.wk], ['Economy', dec(a.eco)]]],
  sr: ['Best strike rate', (a) => a.sr, true, (a, n) => a.balls >= Math.min(250, 60 * n), (a) => [['Strike rate', dec(a.sr, 1)], ['Runs', num(a.runs)]]],
  avg: ['Best batting average', (a) => a.avg, true, (a, n) => a.inn >= Math.min(20, 6 * n) && a.outs > 0, (a) => [['Average', dec(a.avg)], ['Runs', num(a.runs)]]],
  eco: ['Best economy', (a) => a.eco, false, (a, n) => a.bb >= Math.min(600, 120 * n), (a) => [['Economy', dec(a.eco)], ['Wickets', a.wk]]],
  s6: ['Most sixes', (a) => a.s6, true, (a) => a.s6 > 0, (a) => [['Sixes', a.s6], ['Runs', num(a.runs)]]],
  h: ['Most 50+ scores', (a) => a.f50 + a.h100, true, (a) => a.f50 + a.h100 > 0, (a) => [['50s / 100s', `${a.f50}/${a.h100}`], ['Runs', num(a.runs)]]],
  ct: ['Most catches', (a) => a.ct, true, (a) => a.ct > 0, (a) => [['Catches', a.ct], ['Stumpings', a.st]]],
}
const QUAL = { sr: (n) => `at least ${Math.min(250, 60 * n)} balls faced`, avg: (n) => `at least ${Math.min(20, 6 * n)} innings`, eco: (n) => `at least ${Math.min(100, 20 * n)} overs bowled` }
const PAGE = 24

export default function Players() {
  const { idx, rows, filters, photos, route, openPicker } = useApp()
  const [q, setQ] = useState('')
  const [role, setRole] = useState('all')
  const sort = SORTS[route.q.sort] ? route.q.sort : 'runs'
  const [shown, setShown] = useState(PAGE)
  const agg = useMemo(() => aggregatePlayers(rows, idx, filters), [rows, idx, filters])
  const [label, val, hi, qual, card] = SORTS[sort]
  const list = useMemo(() => {
    const s = q.trim().toLowerCase().split(/\s+/).filter(Boolean); const nS = filters.seasons.length || 15
    return [...agg.entries()].filter(([pi, a]) => {
      const p = idx.players[pi]
      if (role !== 'all' && p.r !== role) return false
      if (s.length && !s.every((w) => (p.n + ' ' + p.short).toLowerCase().includes(w))) return false
      return qual(a, nS)
    }).sort((x, y) => (hi ? val(y[1]) - val(x[1]) : val(x[1]) - val(y[1])) || y[1].runs - x[1].runs)
  }, [agg, idx, q, role, val, hi, qual, filters.seasons])
  const T = idx.teams; const team = filters.team !== 'all' ? T[filters.team] : null
  return (
    <div className="grid gap-6 pt-6 sm:pt-10">
      <Section kicker="Player hub" title="Find any player" insight={`${seasonLabel(filters.seasons)}${team ? ` · ${team.name}` : ''}: ${list.length} players. Tap a card to open the full profile with season-by-season stats and comparisons.`}>
        <div className="grid gap-3">
          <FilterBar meta={idx} filters={filters} onOpenSeasons={openPicker} />
          <div className="panel grid gap-3 p-3 sm:p-4 lg:grid-cols-[minmax(0,1fr)_auto_16rem] lg:items-center">
            <label className="flex min-h-12 items-center gap-2 rounded-xl border border-white/10 bg-night-950/70 px-3.5 focus-within:border-orange-ipl">
              <Search className="size-5 text-orange-ipl" />
              <input value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE) }} placeholder="Search a player… (Kohli, Bumrah, Dhoni)" className="h-12 w-full bg-transparent text-[16px] text-white placeholder:text-slate-500 focus:outline-none" />
              {q && <button onClick={() => setQ('')} aria-label="Clear search" className="grid size-9 place-items-center text-slate-400 hover:text-white"><X className="size-4" /></button>}
            </label>
            <Segmented options={ROLES} value={role} onChange={(v) => { setRole(v); setShown(PAGE) }} size="sm" />
            <Select label="Sort by" value={sort} onChange={(v) => { setFilter({ sort: v }); setShown(PAGE) }}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}
            </Select>
          </div>
          {QUAL[sort] && <p className="text-sm text-slate-400">{label}: qualified players only ({QUAL[sort](filters.seasons.length || 15)}).</p>}
        </div>
      </Section>
      {list.length === 0 ? (
        <div className="panel p-10 text-center text-slate-300">No players match these filters. Try a different search or filter.</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-6">
          {list.slice(0, shown).map(([pi, a], i) => {
            const p = idx.players[pi]
            return <PlayerCard key={p.s} p={p} team={T[filters.team !== 'all' ? filters.team : a.lastTeam]} photos={photos} stats={card(a)} rank={i < 3 && !q && role === 'all' ? i + 1 : null} />
          })}
        </div>
      )}
      {shown < list.length && (
        <button onClick={() => setShown((s) => s + PAGE)} className="mx-auto flex min-h-12 items-center gap-2 rounded-full border border-orange-ipl/50 bg-orange-ipl/10 px-8 font-semibold text-white hover:bg-orange-ipl/20">
          Show more players <span className="text-slate-400">({list.length - shown} left)</span>
        </button>
      )}
    </div>
  )
}
