import { useMemo } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useApp } from '../App'
import { useData } from '../lib/data'
import { useRem, useScreen, navigate } from '../lib/hooks'
import { aggregatePlayers, filterMatches, matchKpis } from '../lib/agg'
import { base, ax, vgrad, GOLD } from '../lib/theme'
import { num, dec } from '../lib/format'
import { Section, Stat, TeamChip, Select } from '../components/ui'
import { TrophyIcon, BatIcon, BallIcon } from '../components/icons'
import { setFilter } from '../lib/hooks'
import PlayerPhoto from '../components/PlayerPhoto'
import Chart from '../components/Chart'

export default function Team() {
  const { idx, rows, M, filters, photos, route } = useApp()
  const { data } = useData('points')
  const rem = useRem(); const scr = useScreen()
  const T = idx.teams
  const ti = idx.teamByCode[route.id] ?? 1
  const t = T[ti]
  const f = { season: filters.season, team: ti }
  const k = useMemo(() => matchKpis(filterMatches(M, f), f), [M, filters.season, ti]) // eslint-disable-line
  const agg = useMemo(() => aggregatePlayers(rows, idx, f), [rows, idx, filters.season, ti]) // eslint-disable-line
  const titles = idx.summary.filter((s) => s.champion === ti)
  const finals = idx.summary.filter((s) => s.champion === ti || s.runner_up === ti)

  // head-to-head from filtered matches
  const h2h = useMemo(() => {
    const m = new Map()
    for (const x of filterMatches(M, f)) {
      const opp = x[4] === ti ? x[5] : x[4]; const r = m.get(opp) || { opp, p: 0, w: 0, l: 0, nr: 0 }
      r.p++; if (x[12] === 'No Result') r.nr++; else if (x[8] === ti) r.w++; else r.l++
      m.set(opp, r)
    }
    return [...m.values()].sort((a, b) => b.p - a.p)
  }, [M, filters.season, ti]) // eslint-disable-line

  const pts = (data?.[0] || []).filter((r) => r.team === t.name)
  const journey = {
    ...base(rem), tooltip: { ...base(rem).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (x) => { const r = pts[x[0].dataIndex]; return `<b>${r.season}</b> · ${r.finish}<br/>${r.won} won · ${r.lost} lost${r.no_result ? ` · ${r.no_result} NR` : ''}<br/>${r.points} points (league stage)` } },
    grid: { left: 8, right: 8, top: 30, bottom: 8, containLabel: true },
    xAxis: { type: 'category', data: pts.map((r) => r.season), ...ax(rem), axisLabel: { ...ax(rem).axisLabel, interval: scr.phone ? 1 : 0 } },
    yAxis: { type: 'value', ...ax(rem), min: 0, minInterval: 2 },
    series: [{ type: 'bar', barMaxWidth: 40, data: pts.map((r) => ({ value: r.points, itemStyle: { borderRadius: [8, 8, 0, 0], color: r.finish === 'Champion' ? vgrad('#fff1c9', GOLD) : r.finish === 'Runner-up' ? vgrad('#e5e9f5', '#7d89a855') : r.finish === 'Playoffs' ? vgrad(t.c1, t.c1 + '44') : vgrad(t.c1 + '77', t.c1 + '11'), opacity: filters.season === 'all' || r.season === filters.season ? 1 : 0.3 } })),
      label: { show: true, position: 'top', fontSize: rem * 0.95, formatter: (x) => ({ Champion: '🏆', 'Runner-up': '🥈', Playoffs: '★' }[pts[x.dataIndex].finish] || '') , color: GOLD } }],
  }
  const bat = [...agg.entries()].sort((a, b) => b[1].runs - a[1].runs).slice(0, 5)
  const bowl = [...agg.entries()].sort((a, b) => b[1].wk - a[1].wk).slice(0, 5)
  return (
    <div className="grid gap-12 pt-6 sm:gap-16 sm:pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => navigate('teams')} className="flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white"><ArrowLeft className="size-4" /> All teams</button>
        <Select label="Season" value={filters.season} onChange={(v) => setFilter({ season: v })} className="w-56">
          <option value="all">All seasons</option>{[...idx.seasons].reverse().map((s) => <option key={s} value={s}>IPL {s}</option>)}
        </Select>
      </div>

      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 p-6 sm:p-10" style={{ background: `radial-gradient(50rem 26rem at 100% 0%, ${t.c1}aa, transparent 60%), linear-gradient(135deg, ${t.c1}55, #06103a 60%)` }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(115deg, #fff 0 2px, transparent 2px 18px)' }} />
        <TrophyIcon className="absolute -bottom-8 -right-6 size-64 text-white/[0.07]" strokeWidth={1} />
        <div className="relative">
          <TeamChip team={t} size="lg" />
          <h1 className="mt-4 font-display text-[3rem] font-extrabold uppercase leading-[0.9] text-white sm:text-[4.5rem] 3xl:text-[6rem]">{t.name}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {titles.length ? titles.map((s) => <span key={s.season} className="flex items-center gap-1.5 rounded-full border border-gold/40 bg-night-950/50 px-3 py-1.5 font-display text-lg font-bold text-gold backdrop-blur"><TrophyIcon className="size-5" />{s.season}</span>)
              : <span className="text-slate-200">Abhi tak title nahi jeeta · {finals.length} final{finals.length === 1 ? '' : 's'} khele</span>}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Matches" value={k.matches} sub={filters.season === 'all' ? 'All seasons' : `IPL ${filters.season}`} accent={t.c1} />
        <Stat label="Won" value={k.wins} accent="#2fbf71" sub={`${k.losses} lost${k.nr ? ` · ${k.nr} NR` : ''}`} />
        <Stat label="Win rate" value={k.decided ? (k.wins / k.decided) * 100 : null} decimals={1} suffix="%" accent={GOLD} />
        <Stat label="Chasing wins" value={k.chaseGames ? (k.chaseWins / k.chaseGames) * 100 : null} decimals={0} suffix="%" accent="#5b8cff" sub={`${k.chaseWins} of ${k.chaseGames} chases`} />
      </div>

      <Section kicker="Journey" title="Season by season" insight="Har season ke league points. 🏆 = Champion · 🥈 = Runner-up · ★ = Playoffs tak pahunche.">
        <div className="panel p-4 sm:p-6"><Chart option={journey} className="h-72 sm:h-80 3xl:h-[28rem]" label="League points by season" /></div>
      </Section>

      <Section kicker="Rivalries" title="Head to head" insight={`${t.code} ka har opponent ke against record${filters.season === 'all' ? '' : ` (IPL ${filters.season})`}. Green = jeet, red = haar.`}>
        <div className="panel grid gap-1 p-3 sm:grid-cols-2 sm:gap-x-8 sm:p-6">
          {h2h.map((r, i) => {
            const o = T[r.opp]; const dec_ = r.w + r.l
            return (
              <motion.button key={r.opp} onClick={() => navigate('team', o.code.toLowerCase())} initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.02 }}
                className="flex items-center gap-3 rounded-xl p-2 text-left hover:bg-white/[0.04]">
                <TeamChip team={o} />
                <div className="min-w-0 flex-1">
                  <div className="flex h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="bg-turf" style={{ width: `${dec_ ? (r.w / dec_) * 100 : 0}%` }} /><div className="bg-[#ff4d5a]" style={{ width: `${dec_ ? (r.l / dec_) * 100 : 0}%` }} />
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{r.p} played{r.nr ? ` · ${r.nr} NR` : ''}</div>
                </div>
                <div className="digits w-20 text-right text-[1.5rem]"><span className="text-turf">{r.w}</span><span className="text-slate-500">–</span><span className="text-[#ff6b75]">{r.l}</span></div>
              </motion.button>
            )
          })}
        </div>
      </Section>

      <Section kicker="Legends" title={`${t.code} greats`} insight={`Sirf ${t.name} ke liye banaye runs aur liye wickets${filters.season === 'all' ? '' : ` (IPL ${filters.season})`}.`}>
        <div className="grid gap-4 lg:grid-cols-2">
          {[['Top run-scorers', BatIcon, bat, 'runs', '#ff8a1f'], ['Top wicket-takers', BallIcon, bowl, 'wk', '#a855f7']].map(([title, I, list, key, c]) => (
            <div key={title} className="panel p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-2"><I className="size-5" style={{ color: c }} /><h3 className="font-display text-xl font-bold uppercase text-white">{title}</h3></div>
              <ol className="grid gap-1.5">{list.map(([pi, a], j) => {
                const p = idx.players[pi]
                return <li key={pi}><button onClick={() => navigate('player', p.s, { team: t.code.toLowerCase(), season: filters.season })} className="group flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white/[0.04]">
                  <span className={`digits w-6 text-[1.5rem] ${j === 0 ? 'text-gold' : 'text-slate-500'}`}>{j + 1}</span>
                  <PlayerPhoto p={p} team={t} photos={photos} className="size-12" rounded="rounded-xl" />
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-white group-hover:text-orange-ipl">{p.n}</span><span className="text-xs text-slate-400">{key === 'runs' ? `SR ${dec(a.sr, 1)} · ${a.inn} inns` : `Econ ${dec(a.eco)} · ${a.binn} inns`}</span></span>
                  <span className="digits text-[1.8rem] text-white">{num(a[key])}</span>
                </button></li>
              })}</ol>
            </div>
          ))}
        </div>
        <button onClick={() => navigate('players', null, { team: t.code.toLowerCase(), season: filters.season })} className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-orange-ipl">See every {t.code} player <ArrowRight className="size-4" /></button>
      </Section>
    </div>
  )
}
