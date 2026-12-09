import { House, Users, Shield, MapPin, RotateCcw, SlidersHorizontal, CalendarRange, ChevronDown } from 'lucide-react'
import { motion } from 'motion/react'
import { navigate, setFilter } from '../lib/hooks'
import { BallIcon } from './icons'
import { Select } from './ui'
import { seasonLabel } from '../lib/agg'

export const NAV = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'players', label: 'Players', icon: Users },
  { id: 'teams', label: 'Teams', icon: Shield },
  { id: 'venues', label: 'Venues', icon: MapPin },
]

function Logo() {
  return (
    <button onClick={() => navigate('home')} className="flex items-center gap-2.5 text-left" aria-label="IPL Analysis Dashboard home">
      <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-[#ff5b5b] to-[#9e1018] text-[#fff3d6] shadow-[0_0_24px_-4px_#d4262f]"><BallIcon className="size-6" /></span>
      <span className="leading-none">
        <span className="block font-display text-[1.35rem] font-extrabold uppercase tracking-wide text-white">IPL Analysis</span>
        <span className="block font-display text-[0.85rem] font-semibold uppercase tracking-[0.32em] text-orange-ipl">Dashboard</span>
      </span>
    </button>
  )
}

export function TopNav({ page }) {
  return (
    <header className="pt-safe sticky top-0 z-40 border-b border-white/[0.07] bg-night-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-6 px-4 sm:px-6 3xl:max-w-[1800px]">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((n) => {
            const on = page === n.id || (page === 'player' && n.id === 'players') || (page === 'team' && n.id === 'teams')
            return (
              <button key={n.id} onClick={() => navigate(n.id)} aria-current={on ? 'page' : undefined}
                className={`relative flex h-16 items-center gap-2 px-4 text-[0.95rem] font-semibold transition-colors ${on ? 'text-white' : 'text-slate-400 hover:text-white'}`}>
                <n.icon className="size-[1.1rem]" />{n.label}
                {on && <motion.span layoutId="topnav" className="absolute inset-x-3 bottom-0 h-[3px] rounded-t bg-orange-ipl shadow-[0_0_14px_#ff7a1a]" />}
              </button>
            )
          })}
        </nav>
        <span className="hidden w-40 lg:block" />
      </div>
    </header>
  )
}

export function BottomNav({ page }) {
  return (
    <nav aria-label="Main" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-night-950/90 backdrop-blur-xl lg:hidden">
      <div className="mx-auto grid max-w-xl grid-cols-4">
        {NAV.map((n) => {
          const on = page === n.id || (page === 'player' && n.id === 'players') || (page === 'team' && n.id === 'teams')
          return (
            <button key={n.id} onClick={() => navigate(n.id)} aria-current={on ? 'page' : undefined}
              className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold ${on ? 'text-orange-ipl' : 'text-slate-400'}`}>
              {on && <motion.span layoutId="botnav" className="absolute top-0 h-[3px] w-10 rounded-b bg-orange-ipl shadow-[0_0_12px_#ff7a1a]" />}
              <n.icon className="size-5" />{n.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

/** Global filters (seasons + team) – shared by every page through the URL */
export function SeasonButton({ meta, seasons, onOpen, className = '' }) {
  return (
    <button onClick={onOpen} className={`group relative flex min-h-12 min-w-0 flex-col justify-center rounded-xl border border-white/10 bg-night-950/70 pl-3.5 pr-9 text-left transition-colors hover:border-orange-ipl/60 ${className}`}>
      <span className="label flex items-center gap-1.5 text-[0.62rem] text-slate-400"><CalendarRange className="size-3 text-orange-ipl" />Seasons</span>
      <span className="truncate pb-0.5 text-[16px] font-semibold text-white sm:text-[0.95rem]">{seasonLabel(seasons, { short: true })}</span>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-orange-ipl" />
    </button>
  )
}

export function FilterBar({ meta, filters, extra, onOpenSeasons }) {
  const active = filters.seasons.length > 0 || filters.team !== 'all'
  const team = filters.team !== 'all' ? meta.teams[filters.team] : null
  return (
    <div className="panel flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-center">
      <div className="label hidden shrink-0 items-center gap-2 text-slate-400 lg:flex"><SlidersHorizontal className="size-4 text-orange-ipl" />Filters</div>
      <div className="grid flex-1 grid-cols-2 gap-2 sm:gap-3 lg:max-w-xl">
        <SeasonButton meta={meta} seasons={filters.seasons} onOpen={onOpenSeasons} />
        <Select label="Team" value={team ? team.code.toLowerCase() : 'all'} onChange={(v) => setFilter({ team: v })}>
          <option value="all">All teams</option>
          <optgroup label="Current franchises">{meta.teams.filter((t) => t.active).map((t) => <option key={t.code} value={t.code.toLowerCase()}>{t.name}</option>)}</optgroup>
          <optgroup label="Former franchises">{meta.teams.filter((t) => !t.active).map((t) => <option key={t.code} value={t.code.toLowerCase()}>{t.name}</option>)}</optgroup>
        </Select>
      </div>
      {extra}
      {active && (
        <button onClick={() => setFilter({ seasons: undefined, season: undefined, team: undefined })} className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-medium text-slate-300 hover:border-orange-ipl/60 hover:text-white lg:ml-auto">
          <RotateCcw className="size-4" /> Reset filters
        </button>
      )}
    </div>
  )
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/[0.07]">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-2 px-4 py-8 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 3xl:max-w-[1800px]">
        <span>IPL Analysis Dashboard · IPL 2008–2022 · 950 matches · 2,25,954 deliveries</span>
        <span>Ball-by-ball data · Super overs excluded from player stats</span>
      </div>
    </footer>
  )
}
