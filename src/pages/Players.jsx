import { useMemo, useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Award, CalendarRange, Crosshair, Gauge, Orbit, Radar as RadarIcon, ShieldCheck, Swords, Target, TrendingUp, Users, GitCompareArrows } from 'lucide-react'
import { useData, useImageManifest } from '../lib/data'
import { useRemPx, useScreen, useLowPower, go } from '../lib/hooks'
import { baseOption, axis, gradBar, GOLD, CYAN } from '../lib/theme'
import { num, dec, sr as srf, eco as ecof, overs } from '../lib/format'
import { Card, Title, Kpi, Chip, Tabs, TeamBadge, Skeleton, ErrorBox } from '../components/ui'
import Chart from '../components/Chart'
import Chart3D from '../components/Chart3D'
import TiltCard from '../components/TiltCard'
import PlayerAvatar from '../components/PlayerAvatar'
import PlayerSearch from '../components/PlayerSearch'

const STARS = ['v-kohli', 'rg-sharma', 'ms-dhoni', 'ab-de-villiers', 'ch-gayle', 'jc-buttler', 'jj-bumrah', 'sl-malinga', 'dj-bravo', 'ys-chahal', 'rashid-khan', 'ad-russell']
const DIS_C = { caught: '#38e1ff', bowled: '#ff5d73', lbw: '#f5b700', 'run out': '#7c8cff', stumped: '#3ddc97', 'caught and bowled': '#c084fc', 'hit wicket': '#ff9f43', 'retired out': '#94a3b8', 'obstructing the field': '#64748b' }

export default function Players({ params }) {
  const { data, error } = useData('players', 'overview')
  const manifest = useImageManifest()
  const rem = useRemPx(); const scr = useScreen(); const low = useLowPower()
  const slug = params?.[0] || 'v-kohli'
  const [cmpSlug, setCmp] = useState(null)
  const [tab, setTab] = useState(null)
  const [season, setSeason] = useState('all')
  useEffect(() => { setSeason('all'); setTab(null) }, [slug])
  if (error) return <ErrorBox error={error} />
  if (!data) return <div className="grid gap-4"><Skeleton className="h-14" /><Skeleton className="h-80" /><Skeleton className="h-96" /></div>
  const [players, ov] = data
  const bySlug = Object.fromEntries(players.map((p) => [p.s, p]))
  const p = bySlug[slug] || bySlug['v-kohli']
  const T = ov.teams
  const hasBat = p.bat && p.bat.balls > 0; const hasBowl = p.bowl && p.bowl.balls > 0
  const defTab = hasBat && (!hasBowl || p.r !== 'Bowler') ? 'bat' : 'bowl'
  const t = tab || defTab
  const cmp = cmpSlug ? bySlug[cmpSlug] : null
  const seasons = [...new Set([...(p.bs || []).map((r) => r[0]), ...(p.ws || []).map((r) => r[0])])].sort()

  return (
    <div className="grid gap-4 sm:gap-5 3xl:gap-7">
      <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
        <PlayerSearch players={players} manifest={manifest} teams={T} onSelect={(x) => go('players', x.s)} />
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {STARS.filter((s) => bySlug[s]).slice(0, scr.xl ? 8 : 12).map((s) => (
            <button key={s} onClick={() => go('players', s)} title={bySlug[s].n}
              className={`shrink-0 rounded-full transition-transform hover:scale-110 ${s === p.s ? 'scale-110' : 'opacity-80'}`}>
              <PlayerAvatar player={bySlug[s]} manifest={manifest} teams={T} className="size-10 text-xs 3xl:size-14" ring={s === p.s} />
            </button>
          ))}
        </div>
      </div>

      <ProfileHero p={p} T={T} manifest={manifest} rem={rem} t={t} hasBat={hasBat} hasBowl={hasBowl} />

      <div className="flex flex-wrap items-center gap-3">
        <Tabs value={t} onChange={setTab} tabs={[...(hasBat ? [{ id: 'bat', label: 'Batting' }] : []), ...(hasBowl ? [{ id: 'bowl', label: 'Bowling' }] : []), { id: 'cmp', label: 'Compare' }]} />
        {t !== 'cmp' && (
          <div className="no-scrollbar -mx-1 flex max-w-full gap-2 overflow-x-auto px-1 xl:flex-wrap">
            <Chip active={season === 'all'} onClick={() => setSeason('all')}>Career</Chip>
            {seasons.map((s) => <Chip key={s} active={season === String(s)} onClick={() => setSeason(String(s))}>{s}</Chip>)}
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={p.s + t} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="grid gap-4 sm:gap-5 3xl:gap-7">
          {t === 'bat' && hasBat && <Batting p={p} T={T} rem={rem} scr={scr} season={season} />}
          {t === 'bowl' && hasBowl && <Bowling p={p} T={T} rem={rem} scr={scr} season={season} />}
          {t === 'cmp' && <Compare p={p} cmp={cmp} setCmp={setCmp} players={players} manifest={manifest} T={T} rem={rem} />}
          {t !== 'cmp' && <Universe players={players} p={p} kind={t} T={T} rem={rem} scr={scr} low={low} />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function ProfileHero({ p, T, manifest, rem, t, hasBat, hasBowl }) {
  const team = T[p.t] || { c1: GOLD, c2: '#7c5a00' }
  const pctData = t === 'bowl' ? p.bowl?.pct : p.bat?.pct
  const radar = pctData && {
    ...baseOption(rem),
    tooltip: { ...baseOption(rem).tooltip, formatter: (x) => x.name + '<br/>' + x.value.map((v, i) => `${ind[i].name}: <b>${v}th</b> pct`).join('<br/>') },
    radar: { indicator: [], radius: '68%', splitNumber: 4, axisName: { color: '#cbd5e1', fontSize: rem * 0.72 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } }, splitArea: { areaStyle: { color: ['rgba(255,255,255,0.015)', 'rgba(255,255,255,0.035)'] } }, axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
    series: [{ type: 'radar', symbolSize: 5, data: [{ name: p.n, value: [], areaStyle: { color: team.c1 + '55' }, lineStyle: { color: team.c1, width: 2.5 }, itemStyle: { color: team.c1 } }] }],
  }
  const ind = t === 'bowl'
    ? [['wk', 'Wickets'], ['eco', 'Economy'], ['avg', 'Average'], ['sr', 'Strike rate'], ['dot', 'Dot %']].map(([k, n]) => ({ k, name: n, max: 100 }))
    : [['runs', 'Runs'], ['avg', 'Average'], ['sr', 'Strike rate'], ['bnd', 'Boundary %'], ['six', 'Six rate'], ['dot', 'Low dot %']].map(([k, n]) => ({ k, name: n, max: 100 }))
  if (radar) { radar.radar.indicator = ind; radar.series[0].data[0].value = ind.map((i) => pctData[i.k] ?? 0) }
  return (
    <div className="grid gap-4 sm:gap-5 lg:grid-cols-5 3xl:gap-7">
      <TiltCard color={team.c1} className="lg:col-span-3">
        <div className="relative flex h-full flex-col justify-center overflow-hidden p-5 sm:p-7 3xl:p-10" style={{ background: `radial-gradient(36rem 22rem at 0% 0%, ${team.c1}40, transparent 65%), radial-gradient(30rem 20rem at 100% 100%, ${team.c2}30, transparent 70%)` }}>
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:text-left">
            <AnimatePresence mode="wait">
              <motion.div key={p.s} initial={{ rotateY: 90, opacity: 0, scale: 0.9 }} animate={{ rotateY: 0, opacity: 1, scale: 1 }} exit={{ rotateY: -90, opacity: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }} style={{ transformStyle: 'preserve-3d' }}>
                <PlayerAvatar player={p} manifest={manifest} teams={T} className="size-28 sm:size-36 3xl:size-52" />
              </motion.div>
            </AnimatePresence>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="rounded-full border border-gold-400/40 bg-gold-500/10 px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-gold-300">{p.r}</span>
                {p.potm > 0 && <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[0.7rem] font-semibold text-slate-200">🏅 {p.potm} Player of the Match</span>}
              </div>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl 3xl:text-6xl">{p.n}</h1>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-300 sm:justify-start">
                <TeamBadge team={p.t} teams={T} /><span>{p.t}</span><span className="text-slate-500">·</span>
                <span className="inline-flex items-center gap-1"><CalendarRange className="size-4 text-slate-400" />{p.fs}–{p.ls}</span>
              </div>
              {p.ts.length > 1 && <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:justify-start">{p.ts.map((x) => <TeamBadge key={x} team={x} teams={T} size="sm" />)}</div>}
            </div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
            <MiniStat label="Runs" v={num(p.bat?.runs ?? 0)} />
            <MiniStat label="Wickets" v={num(p.bowl?.wk ?? 0)} />
            <MiniStat label="Catches" v={num(p.fld?.c ?? 0)} extra={p.fld?.st ? `+${p.fld.st} st` : ''} />
          </div>
        </div>
      </TiltCard>
      <Card className="lg:col-span-2">
        <Title icon={RadarIcon} hint={pctData ? `Percentile vs ${t === 'bowl' ? 'bowlers with 300+ balls bowled' : 'batters with 300+ balls faced'} (100 = best)` : 'Percentile ke liye kam se kam 300 balls chahiye'}>Skill Radar</Title>
        {radar ? <Chart option={radar} className="h-64 sm:h-72 3xl:h-[26rem]" label="Percentile radar" /> : <div className="grid h-64 place-items-center text-center text-sm text-slate-400">Sample size kam hai. Radar ke liye 300+ balls chahiye.</div>}
      </Card>
    </div>
  )
}
const MiniStat = ({ label, v, extra }) => (
  <div className="rounded-2xl border border-white/10 bg-ink-950/40 p-3 text-center backdrop-blur 3xl:p-5">
    <div className="font-display text-xl font-bold text-white sm:text-2xl 3xl:text-4xl">{v}{extra && <span className="ml-1 text-xs font-medium text-slate-400">{extra}</span>}</div>
    <div className="text-[0.68rem] uppercase tracking-wider text-slate-400">{label}</div>
  </div>
)

/* ------------------------------ BATTING ------------------------------ */
function Batting({ p, T, rem, scr, season }) {
  const b = p.bat
  const row = season === 'all' ? null : (p.bs || []).find((r) => String(r[0]) === season)
  const k = row
    ? { inn: row[1], runs: row[2], balls: row[3], avg: row[4], sr: row[5], hs: row[6], f50: row[7], h100: row[8], f4: row[9], s6: row[10] }
    : b
  const team = T[p.t] || { c1: GOLD }
  const seasonOpt = {
    ...baseOption(rem), tooltip: { ...baseOption(rem).tooltip, trigger: 'axis' },
    grid: { left: 4, right: 4, top: 36, bottom: 4, containLabel: true },
    legend: { top: 0, textStyle: { color: '#aab3cc', fontSize: rem * 0.72 }, itemWidth: 12, itemHeight: 8 },
    xAxis: { type: 'category', data: p.bs.map((r) => r[0]), ...axis(rem) },
    yAxis: [{ type: 'value', ...axis(rem) }, { type: 'value', ...axis(rem), splitLine: { show: false }, scale: true }],
    series: [
      { name: 'Runs', type: 'bar', barMaxWidth: 34, data: p.bs.map((r) => ({ value: r[2], itemStyle: { borderRadius: [6, 6, 0, 0], color: String(r[0]) === season ? gradBar('#fff1bf', GOLD) : gradBar(team.c1, team.c1 + '22') } })), label: { show: !scr.phone && p.bs.length < 12, position: 'top', color: '#cbd5e1', fontSize: rem * 0.65 } },
      { name: 'Strike rate', type: 'line', yAxisIndex: 1, smooth: true, data: p.bs.map((r) => r[5]), symbolSize: 7, lineStyle: { color: CYAN, width: 2.5, shadowBlur: 10, shadowColor: CYAN }, itemStyle: { color: CYAN } },
    ],
  }
  const ph = ['Powerplay', 'Middle', 'Death'].map((n) => p.bph?.[n] || [0, 0])
  const phaseOpt = {
    ...baseOption(rem), tooltip: { ...baseOption(rem).tooltip, trigger: 'axis', formatter: (x) => `${x[0].name}<br/>Runs: <b>${num(ph[x[0].dataIndex][0])}</b> (${num(ph[x[0].dataIndex][1])} balls)<br/>SR: <b>${dec(x[0].value)}</b>` },
    grid: { left: 4, right: 4, top: 16, bottom: 4, containLabel: true },
    xAxis: { type: 'category', data: ['Powerplay', 'Middle', 'Death'], ...axis(rem) }, yAxis: { type: 'value', ...axis(rem) },
    series: [{ type: 'bar', barWidth: '50%', data: ph.map((x, i) => ({ value: +dec(srf(x[0], x[1])), itemStyle: { borderRadius: [8, 8, 0, 0], color: gradBar(['#3ddc97', GOLD, '#ff5d73'][i], '#ffffff08') } })), label: { show: true, position: 'top', color: '#fff', fontWeight: 700, formatter: '{c}' } }],
  }
  const dis = Object.entries(p.dis || {}).filter(([k]) => k !== 'not out').sort((a, b) => b[1] - a[1])
  const disOpt = {
    ...baseOption(rem), tooltip: { ...baseOption(rem).tooltip, formatter: '{b}: <b>{c}</b> ({d}%)' },
    legend: { bottom: 0, type: 'scroll', textStyle: { color: '#aab3cc', fontSize: rem * 0.7 }, itemWidth: 10, itemHeight: 10, pageTextStyle: { color: '#aab3cc' } },
    series: [{ type: 'pie', radius: ['48%', '72%'], center: ['50%', '44%'], padAngle: 2, itemStyle: { borderRadius: 6 }, label: { show: false },
      data: dis.map(([k, v]) => ({ name: k, value: v, itemStyle: { color: DIS_C[k] || '#94a3b8' } })) }],
  }
  const vs = (p.bvs || []).slice(0, 10)
  const vsOpt = {
    ...baseOption(rem), tooltip: { ...baseOption(rem).tooltip, formatter: (x) => { const r = vs[x.dataIndex]; return `vs <b>${r[0]}</b><br/>${num(r[1])} runs · ${r[2]} balls<br/>SR ${dec(srf(r[1], r[2]))} · Avg ${r[3] ? dec(r[1] / r[3]) : '–'}` } },
    grid: { left: 4, right: 40, top: 4, bottom: 4, containLabel: true },
    xAxis: { type: 'value', show: false }, yAxis: { type: 'category', inverse: true, data: vs.map((r) => T[r[0]]?.code || r[0]), ...axis(rem), axisLabel: { color: '#e8ecf8', fontWeight: 600, fontSize: rem * 0.75 } },
    series: [{ type: 'bar', barWidth: '60%', data: vs.map((r) => ({ value: r[1], itemStyle: { borderRadius: [0, 6, 6, 0], color: gradBar(T[r[0]]?.c1 || GOLD, T[r[0]]?.c2 || GOLD) } })), label: { show: true, position: 'right', color: '#fff', fontSize: rem * 0.72 } }],
  }
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8 3xl:gap-5">
        <Kpi label="Innings" value={k.inn} />
        <Kpi label="Runs" value={k.runs} accent="#ff8a1f" />
        <Kpi label="Average" value={k.avg ?? null} decimals={2} accent={CYAN} />
        <Kpi label="Strike rate" value={k.sr} decimals={2} accent="#ff5d73" />
        <Kpi label="Highest" value={String(k.hs)} accent="#7c8cff" />
        <Kpi label="100s / 50s" value={`${k.h100} / ${k.f50}`} accent="#3ddc97" />
        <Kpi label="Fours" value={k.f4} accent="#c084fc" />
        <Kpi label="Sixes" value={k.s6} accent="#ff9f43" />
      </div>
      {season === 'all' && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 3xl:gap-5">
          <Kpi label="Not outs" value={b.no} /><Kpi label="Ducks" value={b.duck} accent="#ff5d73" />
          <Kpi label="Dot-ball %" value={b.dot} decimals={1} suffix="%" accent="#94a3b8" /><Kpi label="Runs in boundaries" value={b.bnd} decimals={1} suffix="%" accent={GOLD} />
        </div>
      )}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3 3xl:gap-7">
        <Card className="lg:col-span-2"><Title icon={TrendingUp} hint="Har season ke runs (bars) aur strike rate (line)">Season Journey</Title><Chart option={seasonOpt} className="h-72 sm:h-80 3xl:h-[30rem]" label="Runs by season" /></Card>
        <Card><Title icon={Gauge} hint="Phase ke hisaab se strike rate">Phase Strike Rate</Title><Chart option={phaseOpt} className="h-72 sm:h-80 3xl:h-[30rem]" label="Strike rate by phase" /></Card>
      </div>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3 3xl:gap-7">
        <Card><Title icon={Crosshair} hint="Ye batter kaise out hota hai">Dismissal Types</Title>{dis.length ? <Chart option={disOpt} className="h-72 3xl:h-[26rem]" label="Dismissal types" /> : <Empty />}</Card>
        <Card className="lg:col-span-2"><Title icon={Swords} hint="Sabse zyada runs kis team ke against">Runs vs Opponents</Title><Chart option={vsOpt} className="h-72 3xl:h-[26rem]" label="Runs vs opponents" /></Card>
      </div>
    </>
  )
}

/* ------------------------------ BOWLING ------------------------------ */
function Bowling({ p, T, rem, scr, season }) {
  const w = p.bowl
  const row = season === 'all' ? null : (p.ws || []).find((r) => String(r[0]) === season)
  const k = row ? { inn: row[1], balls: row[2], runs: row[3], wk: row[4], eco: row[5], avg: row[6], best: row[7] } : w
  const team = T[p.t] || { c1: GOLD }
  const seasonOpt = {
    ...baseOption(rem), tooltip: { ...baseOption(rem).tooltip, trigger: 'axis' },
    grid: { left: 4, right: 4, top: 36, bottom: 4, containLabel: true },
    legend: { top: 0, textStyle: { color: '#aab3cc', fontSize: rem * 0.72 }, itemWidth: 12, itemHeight: 8 },
    xAxis: { type: 'category', data: p.ws.map((r) => r[0]), ...axis(rem) },
    yAxis: [{ type: 'value', ...axis(rem), minInterval: 1 }, { type: 'value', ...axis(rem), splitLine: { show: false }, scale: true }],
    series: [
      { name: 'Wickets', type: 'bar', barMaxWidth: 34, data: p.ws.map((r) => ({ value: r[4], itemStyle: { borderRadius: [6, 6, 0, 0], color: String(r[0]) === season ? gradBar('#fff1bf', GOLD) : gradBar(team.c1, team.c1 + '22') } })), label: { show: !scr.phone, position: 'top', color: '#cbd5e1', fontSize: rem * 0.65 } },
      { name: 'Economy', type: 'line', yAxisIndex: 1, smooth: true, data: p.ws.map((r) => r[5]), symbolSize: 7, lineStyle: { color: '#ff5d73', width: 2.5 }, itemStyle: { color: '#ff5d73' } },
    ],
  }
  const ph = ['Powerplay', 'Middle', 'Death'].map((n) => p.wph?.[n] || [0, 0, 0])
  const phaseOpt = {
    ...baseOption(rem), tooltip: { ...baseOption(rem).tooltip, trigger: 'axis', formatter: (x) => { const r = ph[x[0].dataIndex]; return `${x[0].name}<br/>Overs: <b>${overs(r[1])}</b> · Wkts: <b>${r[2]}</b><br/>Economy: <b>${dec(ecof(r[0], r[1]))}</b>` } },
    grid: { left: 4, right: 4, top: 30, bottom: 4, containLabel: true },
    legend: { top: 0, textStyle: { color: '#aab3cc', fontSize: rem * 0.72 }, itemWidth: 12, itemHeight: 8 },
    xAxis: { type: 'category', data: ['Powerplay', 'Middle', 'Death'], ...axis(rem) }, yAxis: [{ type: 'value', ...axis(rem) }, { type: 'value', ...axis(rem), splitLine: { show: false }, minInterval: 1 }],
    series: [
      { name: 'Economy', type: 'bar', barWidth: '45%', data: ph.map((x, i) => ({ value: +dec(ecof(x[0], x[1])), itemStyle: { borderRadius: [8, 8, 0, 0], color: gradBar(['#3ddc97', GOLD, '#ff5d73'][i], '#ffffff08') } })), label: { show: true, position: 'top', color: '#fff', fontWeight: 700 } },
      { name: 'Wickets', type: 'line', yAxisIndex: 1, data: ph.map((x) => x[2]), symbolSize: 9, lineStyle: { color: CYAN, width: 2.5 }, itemStyle: { color: CYAN } },
    ],
  }
  const wk = Object.entries(p.wk || {}).sort((a, b) => b[1] - a[1])
  const wkOpt = {
    ...baseOption(rem), tooltip: { ...baseOption(rem).tooltip, formatter: '{b}: <b>{c}</b> ({d}%)' },
    legend: { bottom: 0, type: 'scroll', textStyle: { color: '#aab3cc', fontSize: rem * 0.7 }, itemWidth: 10, itemHeight: 10 },
    series: [{ type: 'pie', radius: ['48%', '72%'], center: ['50%', '44%'], padAngle: 2, itemStyle: { borderRadius: 6 }, label: { show: false }, data: wk.map(([k, v]) => ({ name: k, value: v, itemStyle: { color: DIS_C[k] || '#94a3b8' } })) }],
  }
  const vs = (p.wvs || []).filter((r) => r[1] > 0).slice(0, 10)
  const vsOpt = {
    ...baseOption(rem), tooltip: { ...baseOption(rem).tooltip, formatter: (x) => { const r = vs[x.dataIndex]; return `vs <b>${r[0]}</b><br/>${r[1]} wkts · ${overs(r[3])} ov<br/>Econ ${dec(ecof(r[2], r[3]))} · Avg ${dec(r[2] / r[1])}` } },
    grid: { left: 4, right: 30, top: 4, bottom: 4, containLabel: true },
    xAxis: { type: 'value', show: false }, yAxis: { type: 'category', inverse: true, data: vs.map((r) => T[r[0]]?.code || r[0]), ...axis(rem), axisLabel: { color: '#e8ecf8', fontWeight: 600, fontSize: rem * 0.75 } },
    series: [{ type: 'bar', barWidth: '60%', data: vs.map((r) => ({ value: r[1], itemStyle: { borderRadius: [0, 6, 6, 0], color: gradBar(T[r[0]]?.c1 || GOLD, T[r[0]]?.c2 || GOLD) } })), label: { show: true, position: 'right', color: '#fff', fontSize: rem * 0.72 } }],
  }
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8 3xl:gap-5">
        <Kpi label="Innings" value={k.inn} />
        <Kpi label="Wickets" value={k.wk} accent="#a855f7" />
        <Kpi label="Overs" value={overs(k.balls)} accent="#94a3b8" />
        <Kpi label="Economy" value={k.eco} decimals={2} accent="#ff5d73" />
        <Kpi label="Average" value={k.avg ?? null} decimals={2} accent={CYAN} />
        <Kpi label="Strike rate" value={k.wk ? +(k.balls / k.wk).toFixed(2) : null} decimals={2} accent="#7c8cff" />
        <Kpi label="Best" value={String(k.best)} accent="#3ddc97" />
        <Kpi label="Runs conceded" value={k.runs} accent="#ff9f43" />
      </div>
      {season === 'all' && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 3xl:gap-5">
          <Kpi label="4-wkt hauls" value={w.w4} accent={GOLD} /><Kpi label="5-wkt hauls" value={w.w5} accent="#ff5d73" />
          <Kpi label="Maidens" value={w.mdn} accent="#3ddc97" /><Kpi label="Dot-ball %" value={w.dot} decimals={1} suffix="%" accent={CYAN} />
        </div>
      )}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3 3xl:gap-7">
        <Card className="lg:col-span-2"><Title icon={TrendingUp} hint="Wickets (bars) aur economy (line), season ke hisaab se">Season Journey</Title><Chart option={seasonOpt} className="h-72 sm:h-80 3xl:h-[30rem]" label="Wickets by season" /></Card>
        <Card><Title icon={Gauge} hint="Phase ke hisaab se economy aur wickets">Phase Control</Title><Chart option={phaseOpt} className="h-72 sm:h-80 3xl:h-[30rem]" label="Economy by phase" /></Card>
      </div>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3 3xl:gap-7">
        <Card><Title icon={Target} hint="Wickets kaise milte hain">Wicket Types</Title>{wk.length ? <Chart option={wkOpt} className="h-72 3xl:h-[26rem]" label="Wicket types" /> : <Empty />}</Card>
        <Card className="lg:col-span-2"><Title icon={Swords} hint="Sabse zyada wickets kis team ke against">Wickets vs Opponents</Title>{vs.length ? <Chart option={vsOpt} className="h-72 3xl:h-[26rem]" label="Wickets vs opponents" /> : <Empty />}</Card>
      </div>
    </>
  )
}
const Empty = () => <div className="grid h-48 place-items-center text-sm text-slate-400">Data available nahi hai</div>

/* ------------------------------ 3D UNIVERSE ------------------------------ */
function Universe({ players, p, kind, T, rem, scr, low }) {
  const option = useMemo(() => {
    const bat = kind !== 'bowl'
    const pool = players.filter((x) => (bat ? x.bat && x.bat.balls >= 500 && x.bat.avg : x.bowl && x.bowl.balls >= 600 && x.bowl.avg))
    if (!pool.find((x) => x.s === p.s) && (bat ? p.bat : p.bowl)) pool.push(p)
    const v = (x) => (bat ? [x.bat.avg ?? 0, x.bat.sr, x.bat.runs] : [x.bowl.eco, x.bowl.sr ?? 0, x.bowl.wk])
    const fs = Math.round(rem * 0.66)
    const data = pool.map((x) => {
      const me = x.s === p.s
      return { name: x.n, value: v(x), symbolSize: me ? 22 : 7, itemStyle: { color: me ? '#ffffff' : T[x.t]?.c1 || '#94a3b8', opacity: me ? 1 : 0.75, borderColor: me ? GOLD : undefined, borderWidth: me ? 3 : 0 }, label: { show: me, formatter: x.n, color: '#fff', fontSize: fs + 3, fontWeight: 700, backgroundColor: 'rgba(5,9,20,0.75)', padding: [3, 6], borderRadius: 6, position: 'top' } }
    })
    const names = bat ? ['Average', 'Strike rate', 'Runs'] : ['Economy', 'Strike rate', 'Wickets']
    const ax = (n) => ({ name: n, nameTextStyle: { color: GOLD, fontSize: fs + 1 }, axisLabel: { color: '#8e98b5', fontSize: fs }, axisLine: { lineStyle: { color: 'rgba(255,255,255,0.25)' } }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }, scale: true })
    return {
      tooltip: { ...baseOption(rem).tooltip, formatter: (x) => `<b>${x.name}</b><br/>${names[0]}: ${dec(x.value[0])}<br/>${names[1]}: ${dec(x.value[1])}<br/>${names[2]}: ${num(x.value[2])}` },
      xAxis3D: ax(names[0]), yAxis3D: ax(names[1]), zAxis3D: ax(names[2]),
      grid3D: { boxWidth: 120, boxDepth: 120, boxHeight: 90, environment: 'none', axisPointer: { lineStyle: { color: GOLD } },
        viewControl: { autoRotate: !low, autoRotateSpeed: 4, autoRotateAfterStill: 5, distance: scr.phone ? 300 : 250, alpha: 16, beta: 40, damping: 0.85, center: [0, -8, 0] },
        postEffect: { enable: false }, light: { main: { intensity: 1.2 }, ambient: { intensity: 0.5 } } },
      series: [{ type: 'scatter3D', data, blendMode: 'source-over', emphasis: { itemStyle: { color: GOLD }, label: { show: true, formatter: (x) => x.name, textStyle: { color: '#fff', fontSize: fs + 2, backgroundColor: 'rgba(0,0,0,.6)', padding: 3 } } } }],
    }
  }, [players, p, kind, T, rem, scr.phone, low])
  const bat = kind !== 'bowl'
  return (
    <Card>
      <Title icon={Orbit} hint={bat ? 'Har dot ek batter hai (500+ balls). X = Average, Y = Strike rate, Z = Runs. Safed glowing dot = selected player.' : 'Har dot ek bowler hai (100+ overs). X = Economy, Y = Strike rate, Z = Wickets. Safed glowing dot = selected player.'}>
        3D {bat ? 'Batting' : 'Bowling'} Universe
      </Title>
      <Chart3D option={option} className="h-[22rem] sm:h-[28rem] 3xl:h-[42rem]" label="3D scatter of players" />
    </Card>
  )
}

/* ------------------------------ COMPARE ------------------------------ */
function Compare({ p, cmp, setCmp, players, manifest, T, rem }) {
  const rows = [
    ['Batting innings', (x) => x.bat?.inn ?? 0], ['Runs', (x) => x.bat?.runs ?? 0], ['Batting average', (x) => x.bat?.avg, 2], ['Strike rate', (x) => x.bat?.sr, 2],
    ['Highest score', (x) => x.bat?.hs ?? '–', 's'], ['100s', (x) => x.bat?.h100 ?? 0], ['50s', (x) => x.bat?.f50 ?? 0], ['Sixes', (x) => x.bat?.s6 ?? 0],
    ['Wickets', (x) => x.bowl?.wk ?? 0], ['Economy', (x) => x.bowl?.eco, 2, true], ['Bowling average', (x) => x.bowl?.avg, 2, true], ['Best bowling', (x) => x.bowl?.best ?? '–', 's'],
    ['Catches', (x) => x.fld?.c ?? 0], ['Player of the Match', (x) => x.potm],
  ]
  const ca = T[p.t]?.c1 || GOLD; const cb = cmp ? (T[cmp.t]?.c1 === ca ? CYAN : T[cmp.t]?.c1 || CYAN) : CYAN
  const kind = (p.r === 'Bowler' && (!cmp || cmp.r === 'Bowler')) ? 'bowl' : 'bat'
  const ind = kind === 'bowl' ? [['wk', 'Wickets'], ['eco', 'Economy'], ['avg', 'Average'], ['sr', 'Strike rate'], ['dot', 'Dot %']] : [['runs', 'Runs'], ['avg', 'Average'], ['sr', 'Strike rate'], ['bnd', 'Boundary %'], ['six', 'Six rate'], ['dot', 'Low dot %']]
  const pv = (x) => ind.map(([k]) => x?.[kind]?.pct?.[k] ?? 0)
  const radar = {
    ...baseOption(rem), legend: { bottom: 0, textStyle: { color: '#cbd5e1', fontSize: rem * 0.75 } },
    radar: { indicator: ind.map(([, n]) => ({ name: n, max: 100 })), radius: '62%', center: ['50%', '46%'], axisName: { color: '#cbd5e1', fontSize: rem * 0.72 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } }, splitArea: { areaStyle: { color: ['rgba(255,255,255,0.015)', 'rgba(255,255,255,0.035)'] } }, axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
    series: [{ type: 'radar', data: [
      { name: p.n, value: pv(p), areaStyle: { color: ca + '44' }, lineStyle: { color: ca, width: 2.5 }, itemStyle: { color: ca } },
      ...(cmp ? [{ name: cmp.n, value: pv(cmp), areaStyle: { color: cb + '44' }, lineStyle: { color: cb, width: 2.5 }, itemStyle: { color: cb } }] : []),
    ] }],
  }
  return (
    <div className="grid gap-4 sm:gap-5 lg:grid-cols-5 3xl:gap-7">
      <Card className="lg:col-span-2">
        <Title icon={GitCompareArrows} hint="Doosra player chunein">Head-to-head Compare</Title>
        <PlayerSearch players={players} manifest={manifest} teams={T} onSelect={(x) => setCmp(x.s)} placeholder="Compare karne ke liye player search karein…" />
        <Chart option={radar} className="mt-3 h-72 sm:h-80 3xl:h-[28rem]" label="Comparison radar" />
        <p className="text-center text-xs text-slate-400">Percentile scale (0–100). {kind === 'bowl' ? 'Bowling' : 'Batting'} profile.</p>
      </Card>
      <Card className="lg:col-span-3">
        <div className="mb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="flex min-w-0 flex-col items-center gap-2 text-center"><PlayerAvatar player={p} manifest={manifest} teams={T} className="size-16 sm:size-20" /><span className="truncate font-display font-bold text-white">{p.n}</span></div>
          <span className="font-display text-lg font-bold text-slate-500">VS</span>
          <div className="flex min-w-0 flex-col items-center gap-2 text-center">{cmp ? <><PlayerAvatar player={cmp} manifest={manifest} teams={T} className="size-16 sm:size-20" /><span className="truncate font-display font-bold text-white">{cmp.n}</span></> : <span className="grid size-16 place-items-center rounded-full border border-dashed border-white/20 text-xs text-slate-500 sm:size-20">?</span>}</div>
        </div>
        <table className="w-full text-sm 3xl:text-base">
          <tbody>
            {rows.map(([label, f, d, lowBetter]) => {
              const a = f(p), b = cmp ? f(cmp) : null
              const isNum = d !== 's' && typeof a === 'number' && typeof b === 'number'
              const aWin = isNum && (lowBetter ? a < b : a > b), bWin = isNum && (lowBetter ? b < a : b > a)
              const show = (v) => (v === null || v === undefined ? '–' : d === 's' ? v : d ? dec(v, d) : num(v))
              return (
                <tr key={label} className="border-t border-white/[0.06]">
                  <td className={`py-2 text-left font-semibold tabular-nums ${aWin ? 'text-gold-300' : 'text-slate-200'}`}>{show(a)}</td>
                  <td className="py-2 text-center text-xs uppercase tracking-wider text-slate-400">{label}</td>
                  <td className={`py-2 text-right font-semibold tabular-nums ${bWin ? 'text-gold-300' : 'text-slate-200'}`}>{cmp ? show(b) : '–'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
