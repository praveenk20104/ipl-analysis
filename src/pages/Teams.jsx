import { useMemo } from 'react'
import { motion } from 'motion/react'
import { useApp } from '../App'
import { useLowPower, useRem, useScreen, navigate } from '../lib/hooks'
import { filterMatches, matchKpis, seasonLabel } from '../lib/agg'
import { base, GOLD } from '../lib/theme'
import { dec } from '../lib/format'
import { FilterBar } from '../components/Layout'
import { Section } from '../components/ui'
import { TrophyIcon } from '../components/icons'
import TiltCard from '../components/TiltCard'
import Chart3D from '../components/Chart3D'

export default function Teams() {
  const { idx, M, filters, openPicker } = useApp()
  const rem = useRem(); const scr = useScreen(); const low = useLowPower()
  const T = idx.teams
  const titles = {}; idx.summary.forEach((s) => { if (!filters.seasons.length || filters.seasons.includes(s.season)) titles[s.champion] = (titles[s.champion] || 0) + 1 })
  const cards = T.map((t, i) => ({ t, i, k: matchKpis(filterMatches(M, { seasons: filters.seasons, team: i }), { team: i }) })).filter((c) => c.k.matches > 0)
    .sort((a, b) => (titles[b.i] || 0) - (titles[a.i] || 0) || b.t.active - a.t.active || b.k.wins / (b.k.decided || 1) - a.k.wins / (a.k.decided || 1))
  return (
    <div className="grid gap-12 pt-6 sm:gap-16 sm:pt-10">
      <Section kicker="Franchises" title="Pick a team" insight={`${seasonLabel(filters.seasons)}: ${cards.length} teams. Tap a team to see its journey, rivalries and legends.`}>
        <div className="grid gap-4">
          <FilterBar meta={idx} filters={filters} onOpenSeasons={openPicker} />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {cards.map(({ t, i, k }, n) => {
              const dim = filters.team !== 'all' && filters.team !== i
              return (
                <motion.div key={t.code} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: n * 0.03 }} className={dim ? 'opacity-35' : ''}>
                  <TiltCard glow={t.c1} className="h-full rounded-2xl">
                    <button onClick={() => navigate('team', t.code.toLowerCase())} className="relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 p-4 text-left hover:border-white/30 sm:p-5" style={{ background: `linear-gradient(160deg, ${t.c1} 0%, ${t.c1}55 35%, #06103a 80%)` }}>
                      <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'repeating-linear-gradient(115deg, #fff 0 2px, transparent 2px 16px)' }} />
                      <div className="relative flex items-start justify-between">
                        <span className="digits text-[2.6rem] text-white drop-shadow">{t.code}</span>
                        {!t.active && <span className="rounded-full bg-night-950/60 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-300">Former</span>}
                      </div>
                      <div className="relative mt-1 min-h-[2.6em] font-display text-lg font-bold uppercase leading-tight text-white">{t.name}</div>
                      <div className="relative mt-3 flex min-h-6 gap-0.5">{Array.from({ length: titles[i] || 0 }).map((_, j) => <TrophyIcon key={j} className="size-6 text-gold drop-shadow-[0_0_8px_#f8c548]" />)}</div>
                      <div className="relative mt-3 grid grid-cols-2 gap-2 border-t border-white/15 pt-3">
                        <div><div className="digits text-[1.6rem] text-white">{k.matches}</div><div className="text-[0.65rem] font-semibold uppercase tracking-wider text-slate-300">Matches</div></div>
                        <div><div className="digits text-[1.6rem] text-white">{k.decided ? dec((k.wins / k.decided) * 100, 0) : '–'}%</div><div className="text-[0.65rem] font-semibold uppercase tracking-wider text-slate-300">Win rate</div></div>
                      </div>
                    </button>
                  </TiltCard>
                </motion.div>
              )
            })}
          </div>
          <p className="text-sm text-slate-400">Win rate = wins ÷ matches with a result (no-results excluded). Super Over wins count as wins.</p>
        </div>
      </Section>
      <Skyline idx={idx} M={M} filters={filters} rem={rem} scr={scr} low={low} />
    </div>
  )
}

function Skyline({ idx, M, filters, rem, scr, low }) {
  const T = idx.teams
  const option = useMemo(() => {
    const teams = T.map((t, i) => i)
    const seasons = idx.seasons
    const champ = Object.fromEntries(idx.summary.map((s) => [s.season, s.champion]))
    const data = []
    seasons.forEach((s, si) => teams.forEach((ti) => {
      const k = matchKpis(filterMatches(M, { seasons: [s], team: ti }), { team: ti })
      if (!k.matches) return
      const on = (filters.team === 'all' || filters.team === ti) && (!filters.seasons.length || filters.seasons.includes(s))
      data.push({ value: [si, ti, k.wins], itemStyle: { color: champ[s] === ti ? GOLD : T[ti].c1, opacity: on ? 1 : 0.12 }, raw: [s, ti, k.wins, k.matches, champ[s] === ti] })
    }))
    const fs = Math.round(rem * 0.68)
    return {
      tooltip: { ...base(rem).tooltip, formatter: (x) => { const [s, ti, w, m, c] = x.data.raw; return `<b>${T[ti].name}</b> · ${s}<br/>${w} wins in ${m} matches${c ? '<br/><b style="color:#f8c548">🏆 Champion</b>' : ''}` } },
      xAxis3D: { type: 'category', data: seasons, name: '', axisLabel: { color: '#9fb0d9', fontSize: fs, interval: scr.phone ? 2 : 0 } },
      yAxis3D: { type: 'category', data: T.map((t) => t.code), name: '', axisLabel: { color: '#dfe6fb', fontSize: fs, interval: 0 } },
      zAxis3D: { type: 'value', name: 'Wins', nameTextStyle: { color: GOLD, fontSize: fs }, axisLabel: { color: '#9fb0d9', fontSize: fs } },
      grid3D: { boxWidth: 210, boxDepth: 150, boxHeight: 60, environment: 'none',
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.25)' } }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } }, axisPointer: { lineStyle: { color: GOLD } },
        light: { main: { intensity: 1.3, shadow: !scr.phone && !low, alpha: 40, beta: 30 }, ambient: { intensity: 0.45 } },
        viewControl: { autoRotate: !low, autoRotateSpeed: 3, autoRotateAfterStill: 6, distance: scr.phone ? 360 : 270, alpha: 22, beta: 32, minDistance: 180, maxDistance: 500 },
        postEffect: { enable: !scr.phone && !low, SSAO: { enable: true, radius: 2, intensity: 1.1 } }, temporalSuperSampling: { enable: !scr.phone && !low } },
      series: [{ type: 'bar3D', data, shading: 'realistic', barSize: 6.5, bevelSize: 0.3, realisticMaterial: { roughness: 0.5 } }],
    }
  }, [T, idx, M, filters.team, filters.seasons, rem, scr.phone, low])
  return (
    <Section kicker="3D view" title="The title race skyline" insight="Each bar is one team in one season. Height shows matches won, and gold bars are that year's champions. Your season and team filters highlight the matching bars.">
      <div className="panel p-2 sm:p-4"><Chart3D option={option} className="h-[24rem] sm:h-[30rem] 3xl:h-[44rem]" label="3D wins by team and season" /></div>
    </Section>
  )
}
