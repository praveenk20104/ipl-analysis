import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { MapPin } from 'lucide-react'
import { useApp } from '../App'
import { filterMatches, venueStats } from '../lib/agg'
import { num, dec } from '../lib/format'
import { FilterBar } from '../components/Layout'
import { Section, Stat, Segmented, TeamChip } from '../components/ui'

export default function Venues() {
  const { idx, M, filters, openPicker } = useApp()
  const [country, setCountry] = useState('all')
  const [sel, setSel] = useState(null)
  const all = useMemo(() => venueStats(filterMatches(M, filters), idx.venues), [M, filters, idx])
  const list = all.filter((v) => country === 'all' || v.country === country)
  const v = list.find((x) => x.i === sel) || list[0]
  const T = idx.teams
  const countries = [...new Set(all.map((x) => x.country))]
  return (
    <div className="grid gap-12 pt-6 sm:gap-16 sm:pt-10">
      <Section kicker="Grounds" title="Venue guide" insight={`${list.length} venues. Where is it better to bat first, and where should you chase? Tap a venue for details.`}>
        <div className="grid gap-3">
          <FilterBar meta={idx} filters={filters} onOpenSeasons={openPicker} extra={<Segmented size="sm" value={country} onChange={(c) => { setCountry(c); setSel(null) }} options={[{ value: 'all', label: 'All' }, ...countries.map((c) => ({ value: c, label: c }))]} />} />
        </div>
      </Section>
      {v && (
        <motion.section key={v.i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="panel relative overflow-hidden p-6 sm:p-8">
            <div className="label flex items-center gap-2 text-orange-ipl"><MapPin className="size-4" />{v.city}, {v.country}</div>
            <h1 className="mt-2 font-display text-[2.6rem] font-extrabold uppercase leading-[0.92] text-white sm:text-[3.2rem]">{v.name}</h1>
            <Pitch v={v} />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Stat label="Matches" value={v.matches} />
            <Stat label="Avg 1st innings" value={v.avgFirst} decimals={0} accent="#f8c548" sub="Excludes rain-affected & no-result games" />
            <Stat label="Sixes" value={v.sixes} accent="#5b8cff" sub={`${dec(v.sixes / v.matches, 1)} per match`} />
            <Stat label="Highest total" value={v.hi ? `${v.hi[1]}/${v.hi[2]}` : '–'} accent="#2fbf71" sub={v.hi ? T[v.hi[0]].name : ''} />
          </div>
        </motion.section>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4">
        {list.map((x) => (
          <button key={x.i} onClick={() => { setSel(x.i); scrollTo({ top: 0, behavior: 'smooth' }) }} className={`panel flex items-center gap-4 p-4 text-left transition-colors hover:border-white/25 ${x.i === v?.i ? '!border-orange-ipl/70 shadow-[0_0_30px_-12px_#ff7a1a]' : ''}`}>
            <div className="digits grid size-14 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-[1.7rem] text-white">{x.matches}</div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-lg font-bold uppercase text-white">{x.name}</div>
              <div className="text-xs text-slate-400">{x.city} · avg 1st inns {x.avgFirst ? dec(x.avgFirst, 0) : '–'}</div>
              <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="bg-gold" style={{ width: `${x.batFirstPct ?? 0}%` }} /><div className="bg-[#5b8cff]" style={{ width: `${x.batFirstPct === null ? 0 : 100 - x.batFirstPct}%` }} /></div>
            </div>
          </button>
        ))}
      </div>
      <p className="-mt-6 text-sm text-slate-400"><span className="mr-1 inline-block size-2.5 rounded-full bg-gold" /> won batting first <span className="ml-3 mr-1 inline-block size-2.5 rounded-full bg-[#5b8cff]" /> won chasing</p>
    </div>
  )
}

/* Cricket pitch graphic: the strip is split by how matches were won */
function Pitch({ v }) {
  const bf = v.batFirstPct ?? 0
  return (
    <div className="mt-6">
      <div className="relative mx-auto h-28 max-w-md overflow-hidden rounded-full bg-[radial-gradient(ellipse_at_center,#2aa35a,#0f4a2a)] p-4 shadow-inner">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #ffffff10 0 22px, transparent 22px 44px)' }} />
        <div className="relative mx-auto flex h-full w-[78%] overflow-hidden rounded-md shadow-lg">
          <motion.div initial={{ width: 0 }} animate={{ width: `${bf}%` }} transition={{ duration: 0.9 }} className="flex items-center justify-center bg-gradient-to-r from-[#e6c58e] to-[#f8c548] font-display text-lg font-bold text-night-950">{bf >= 18 && `${dec(bf, 0)}%`}</motion.div>
          <div className="flex flex-1 items-center justify-center bg-gradient-to-r from-[#7ea0ff] to-[#5b8cff] font-display text-lg font-bold text-night-950">{100 - bf >= 18 && `${dec(100 - bf, 0)}%`}</div>
        </div>
      </div>
      <div className="mx-auto mt-3 flex max-w-md justify-between text-sm"><span className="text-gold">Bat first won {v.batFirstWins}</span><span className="text-[#8fb0ff]">Chasing won {v.chaseWins}</span></div>
      <p className="mt-3 text-center text-[0.95rem] text-slate-300">{v.batFirstWins + v.chaseWins === 0 ? 'No completed matches in this selection.' : bf > 55 ? 'Teams batting first have the better record here.' : bf < 45 ? 'Chasing has been the more successful option here.' : 'Batting first and chasing have been almost equally successful here.'}</p>
    </div>
  )
}
