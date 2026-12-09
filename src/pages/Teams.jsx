import { useMemo } from 'react'
import { Trophy, Swords, TrendingUp, Flame, Target, ArrowDownToLine, ArrowUpToLine, Medal } from 'lucide-react'
import { useData, useImageManifest } from '../lib/data'
import { useRemPx, useScreen, useLowPower, go } from '../lib/hooks'
import { baseOption, axis, gradBar, GOLD, CYAN } from '../lib/theme'
import { num, dec } from '../lib/format'
import { Card, Title, Kpi, TeamBadge, Skeleton, ErrorBox } from '../components/ui'
import Chart from '../components/Chart'
import Chart3D from '../components/Chart3D'
import TiltCard from '../components/TiltCard'
import PlayerAvatar from '../components/PlayerAvatar'

const ORDER = ['Mumbai Indians', 'Chennai Super Kings', 'Kolkata Knight Riders', 'Royal Challengers Bangalore', 'Sunrisers Hyderabad', 'Rajasthan Royals', 'Delhi Capitals', 'Punjab Kings', 'Gujarat Titans', 'Lucknow Super Giants', 'Deccan Chargers', 'Rising Pune Supergiant', 'Gujarat Lions', 'Pune Warriors', 'Kochi Tuskers Kerala']
const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function Teams({ params }) {
  const { data, error } = useData('teams', 'overview')
  const manifest = useImageManifest()
  const rem = useRemPx(); const scr = useScreen(); const low = useLowPower()
  if (error) return <ErrorBox error={error} />
  if (!data) return <div className="grid gap-4"><Skeleton className="h-24" /><Skeleton className="h-72" /></div>
  const [teams, ov] = data; const T = ov.teams
  const name = ORDER.find((t) => T[t].code.toLowerCase() === (params?.[0] || 'mi').toLowerCase()) || 'Mumbai Indians'
  const d = teams[name]; const o = d.o; const c = T[name]
  return (
    <div className="grid gap-4 sm:gap-5 3xl:gap-7">
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap">
        {ORDER.map((t) => (
          <button key={t} onClick={() => go('teams', T[t].code.toLowerCase())} aria-pressed={t === name}
            className={`shrink-0 rounded-xl p-1 transition-all ${t === name ? 'scale-105 bg-white/10 ring-2' : 'opacity-70 hover:opacity-100'}`} style={t === name ? { '--tw-ring-color': T[t].c1 } : undefined} title={t}>
            <TeamBadge team={t} teams={T} size="lg" />
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-5 3xl:gap-7">
        <TiltCard color={c.c1} className="lg:col-span-3">
          <div className="relative h-full overflow-hidden p-5 sm:p-7 3xl:p-10" style={{ background: `radial-gradient(40rem 20rem at 0% 0%, ${c.c1}55, transparent 60%), radial-gradient(30rem 20rem at 100% 100%, ${c.c2}33, transparent 70%)` }}>
            <div className="flex items-center gap-3"><TeamBadge team={name} teams={T} size="lg" /><span className="text-xs uppercase tracking-[0.2em] text-slate-300">{o.first_season}–{o.last_season} · {o.seasons} seasons</span></div>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-5xl 3xl:text-6xl">{name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {o.titles > 0 ? Array.from({ length: o.titles }).map((_, i) => <Trophy key={i} className="size-7 text-gold-400 drop-shadow-[0_0_10px_#f5b700] 3xl:size-10" />) : <span className="text-sm text-slate-400">Title abhi tak nahi jeeta</span>}
              {o.titles > 0 && <span className="ml-1 font-display text-lg font-bold text-gold-300">{o.titles} title{o.titles > 1 ? 's' : ''}</span>}
            </div>
            <Trophy className="absolute -bottom-6 -right-6 size-44 text-white/[0.05]" />
          </div>
        </TiltCard>
        <div className="grid grid-cols-2 gap-3 lg:col-span-2 3xl:gap-5">
          <Kpi label="Matches" value={o.matches} accent={c.c1} />
          <Kpi label="Win %" value={o.win_pct} decimals={1} suffix="%" accent="#3ddc97" sub={`${o.wins}W · ${o.losses}L · ${o.no_result} NR`} />
          <Kpi label="Finals played" value={o.finals} accent={GOLD} />
          <Kpi label="Sixes hit" value={o.sixes} accent="#ff9f43" />
        </div>
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3 3xl:gap-7">
        <Card className="lg:col-span-2"><Journey d={d} c={c} rem={rem} scr={scr} /></Card>
        <Card>
          <Title icon={Medal}>Team Records</Title>
          <div className="grid gap-2">
            <Rec icon={ArrowUpToLine} k="Highest total" v={o.highest_total} s={`vs ${T[o.highest_vs]?.code} · ${o.highest_season}`} col="#3ddc97" />
            <Rec icon={ArrowDownToLine} k="Lowest total" v={o.lowest_total} s={`vs ${T[o.lowest_vs]?.code} · ${o.lowest_season}`} col="#ff5d73" />
            <Rec icon={Flame} k="Total runs" v={num(o.total_runs)} s={`${num(o.fours)} fours · ${num(o.sixes)} sixes`} col="#ff9f43" />
            <Rec icon={Target} k="Super Over wins" v={o.super_over_wins} s={`Toss jeete: ${o.toss_wins}`} col={CYAN} />
          </div>
        </Card>
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-5 3xl:gap-7">
        <Card className="lg:col-span-3"><H2H d={d} T={T} name={name} rem={rem} /></Card>
        <Card className="lg:col-span-2">
          <Title icon={TrendingUp} hint={`Sirf ${name} ke liye stats`}>Franchise Legends</Title>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <Legend title="Top run-scorers" rows={d.bat} unit="runs" manifest={manifest} T={T} team={name} />
            <Legend title="Top wicket-takers" rows={d.bowl} unit="wkts" manifest={manifest} T={T} team={name} />
          </div>
        </Card>
      </div>
      <Card><H2H3D teams={teams} T={T} rem={rem} scr={scr} low={low} /></Card>
    </div>
  )
}

const Rec = ({ icon: I, k, v, s, col }) => (
  <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
    <span className="grid size-10 place-items-center rounded-xl" style={{ background: col + '1f', color: col }}><I className="size-5" /></span>
    <div className="min-w-0 flex-1"><div className="text-[0.68rem] uppercase tracking-wider text-slate-400">{k}</div><div className="truncate text-xs text-slate-400">{s}</div></div>
    <div className="font-display text-xl font-bold text-white">{v}</div>
  </div>
)

function Legend({ title, rows, unit, manifest, T, team }) {
  const max = rows[0]?.[1] || 1
  return (
    <div>
      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</div>
      <ol className="grid gap-1">
        {rows.slice(0, 6).map(([n, v], i) => (
          <li key={n}><button onClick={() => go('players', slug(n))} className="flex w-full items-center gap-2 rounded-lg px-1.5 py-1.5 text-left hover:bg-white/[0.04]">
            <PlayerAvatar player={{ n, s: slug(n), t: team }} manifest={manifest} teams={T} className="size-8 text-[0.65rem]" ring={false} />
            <span className="min-w-0 flex-1"><span className="block truncate text-sm text-white">{n}</span>
              <span className="mt-1 block h-1 rounded-full bg-white/[0.06]"><span className="block h-full rounded-full" style={{ width: `${(v / max) * 100}%`, background: T[team].c1 }} /></span></span>
            <span className="text-right font-display text-sm font-bold tabular-nums text-white">{num(v)}<span className="ml-0.5 text-[0.6rem] font-normal text-slate-400">{i === 0 ? unit : ''}</span></span>
          </button></li>
        ))}
      </ol>
    </div>
  )
}

function Journey({ d, c, rem, scr }) {
  const s = d.seasons
  const opt = {
    ...baseOption(rem),
    tooltip: { ...baseOption(rem).tooltip, trigger: 'axis', formatter: (x) => { const r = s[x[0].dataIndex]; return `<b>${r.season}</b><br/>${r.won}W · ${r.lost}L${r.nr ? ` · ${r.nr} NR` : ''} · ${r.pts} pts<br/>League position: ${r.pos}<br/>Finish: <b>${r.finish}</b>` } },
    grid: { left: 4, right: 4, top: 20, bottom: 4, containLabel: true },
    xAxis: { type: 'category', data: s.map((r) => r.season), ...axis(rem), axisLabel: { ...axis(rem).axisLabel, interval: scr.phone ? 1 : 0 } },
    yAxis: { type: 'value', ...axis(rem), minInterval: 2, name: '' },
    series: [{
      type: 'bar', barMaxWidth: 34,
      data: s.map((r) => ({ value: r.pts, itemStyle: { borderRadius: [6, 6, 0, 0], color: r.finish === 'Champion' ? gradBar('#fff1bf', GOLD) : r.finish === 'Runner-up' ? gradBar('#e2e8f0', '#64748b55') : r.finish === 'Playoffs' ? gradBar(c.c1, c.c1 + '33') : gradBar(c.c1 + '88', c.c1 + '11') } })),
      label: { show: true, position: 'top', formatter: (x) => s[x.dataIndex].finish === 'Champion' ? '🏆' : s[x.dataIndex].finish === 'Runner-up' ? '🥈' : '', fontSize: rem },
    }],
  }
  return (<><Title icon={TrendingUp} hint="League points har season · 🏆 Champion · 🥈 Runner-up · bright bar = Playoffs">Season-by-Season Journey</Title><Chart option={opt} className="h-72 sm:h-80 3xl:h-[28rem]" label="Points by season" /></>)
}

function H2H({ d, T, name, rem }) {
  const r = [...d.h2h].sort((a, b) => b[1] - a[1])
  const opt = {
    ...baseOption(rem),
    tooltip: { ...baseOption(rem).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (x) => { const k = r[x[0].dataIndex]; return `${name} vs <b>${k[0]}</b><br/>Played ${k[1]} · Won <b style="color:#3ddc97">${k[2]}</b> · Lost <b style="color:#ff5d73">${k[3]}</b>${k[4] ? ` · NR ${k[4]}` : ''}<br/>Win %: ${dec((k[2] / (k[1] - k[4] || 1)) * 100, 1)}` } },
    legend: { top: 0, right: 0, textStyle: { color: '#aab3cc', fontSize: rem * 0.72 }, itemWidth: 12, itemHeight: 8 },
    grid: { left: 4, right: 8, top: 30, bottom: 4, containLabel: true },
    xAxis: { type: 'value', ...axis(rem), minInterval: 1 },
    yAxis: { type: 'category', inverse: true, data: r.map((k) => T[k[0]].code), ...axis(rem), axisLabel: { color: '#e8ecf8', fontWeight: 600, fontSize: rem * 0.75 } },
    series: [
      { name: 'Won', type: 'bar', stack: 'a', barWidth: '62%', data: r.map((k) => k[2]), itemStyle: { color: gradBar('#3ddc97', '#1c8a5e'), borderRadius: [4, 0, 0, 4] }, label: { show: true, color: '#06281a', fontWeight: 700, fontSize: rem * 0.7, formatter: (x) => x.value || '' } },
      { name: 'Lost', type: 'bar', stack: 'a', data: r.map((k) => k[3]), itemStyle: { color: gradBar('#ff5d73', '#9b2335'), borderRadius: [0, 4, 4, 0] }, label: { show: true, color: '#fff', fontWeight: 700, fontSize: rem * 0.7, formatter: (x) => x.value || '' } },
      { name: 'No result', type: 'bar', stack: 'a', data: r.map((k) => k[4] || null), itemStyle: { color: '#64748b' } },
    ],
  }
  return (<><Title icon={Swords} hint="Har opponent ke against jeet aur haar">Head-to-Head Record</Title><Chart option={opt} className="h-80 sm:h-96 3xl:h-[34rem]" label="Head to head record" /></>)
}

function H2H3D({ teams, T, rem, scr, low }) {
  const option = useMemo(() => {
    const list = ORDER.slice(0, 10)
    const data = []
    list.forEach((a, i) => list.forEach((b, j) => {
      if (a === b) return
      const r = teams[a].h2h.find((k) => k[0] === b); if (!r) return
      const pct = r[1] - r[4] ? (r[2] / (r[1] - r[4])) * 100 : 0
      data.push({ value: [j, i, +pct.toFixed(1)], raw: [a, b, r] })
    }))
    const fs = Math.round(rem * 0.66)
    return {
      tooltip: { ...baseOption(rem).tooltip, formatter: (x) => { const [a, b, r] = x.data.raw; return `<b>${a}</b> vs ${b}<br/>Won ${r[2]} of ${r[1]} · Win % <b>${x.value[2]}</b>` } },
      visualMap: { show: false, min: 0, max: 100, inRange: { color: ['#9b2335', '#ff5d73', '#475569', '#3ddc97', '#1c8a5e'] } },
      xAxis3D: { type: 'category', data: list.map((t) => T[t].code), name: 'Opponent', nameTextStyle: { color: GOLD, fontSize: fs }, axisLabel: { color: '#cbd5e1', fontSize: fs, interval: 0 } },
      yAxis3D: { type: 'category', data: list.map((t) => T[t].code), name: 'Team', nameTextStyle: { color: GOLD, fontSize: fs }, axisLabel: { color: '#cbd5e1', fontSize: fs, interval: 0 } },
      zAxis3D: { type: 'value', name: 'Win %', max: 100, nameTextStyle: { color: GOLD, fontSize: fs }, axisLabel: { color: '#8e98b5', fontSize: fs } },
      grid3D: { boxWidth: 160, boxDepth: 160, boxHeight: 60, environment: 'none', axisLine: { lineStyle: { color: 'rgba(255,255,255,0.25)' } }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
        light: { main: { intensity: 1.2, shadow: !scr.phone && !low, alpha: 40, beta: 30 }, ambient: { intensity: 0.45 } },
        viewControl: { autoRotate: !low, autoRotateSpeed: 4, autoRotateAfterStill: 5, distance: scr.phone ? 330 : 270, alpha: 28, beta: 30 } },
      series: [{ type: 'bar3D', data, shading: 'lambert', barSize: 9, bevelSize: 0.3, emphasis: { label: { show: false } } }],
    }
  }, [teams, T, rem, scr.phone, low])
  return (<><Title icon={Swords} hint="Current 10 franchises ka rivalry matrix: har bar ki height = team ka opponent ke against win %. Green = dominance, red = struggle.">3D Rivalry Matrix</Title><Chart3D option={option} className="h-[22rem] sm:h-[28rem] 3xl:h-[40rem]" label="3D head to head win percentage matrix" /></>)
}
