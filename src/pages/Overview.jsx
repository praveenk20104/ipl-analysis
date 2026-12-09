import { lazy, Suspense, useMemo, useState } from 'react'
import { Trophy, Activity, Target, Flame, Swords, Medal, Crown, Coins, TrendingUp, Layers3, Sparkles as SparkIcon, Zap } from 'lucide-react'
import { motion } from 'motion/react'
import { useData, useImageManifest } from '../lib/data'
import { useLowPower, useRemPx, useScreen, go } from '../lib/hooks'
import { baseOption, axis, gradBar, GOLD, CYAN } from '../lib/theme'
import { num, dec, pctf } from '../lib/format'
import { Card, Title, Kpi, Chip, Tabs, TeamBadge, Skeleton, ErrorBox } from '../components/ui'
import Chart from '../components/Chart'
import Chart3D from '../components/Chart3D'
import TiltCard from '../components/TiltCard'
import PlayerAvatar from '../components/PlayerAvatar'

const Hero3D = lazy(() => import('../components/Hero3D'))
const ACTIVE = ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders', 'Royal Challengers Bangalore', 'Rajasthan Royals', 'Sunrisers Hyderabad', 'Delhi Capitals', 'Punjab Kings', 'Gujarat Titans', 'Lucknow Super Giants']

function StaticBall() {
  return <div className="mx-auto aspect-square w-40 rounded-full bg-[radial-gradient(circle_at_30%_25%,#ff6b5b,#b3121b_55%,#3b0508)] shadow-[0_30px_80px_-20px_#ff3b3b]" />
}

export default function Overview({ params }) {
  const { data, error } = useData('overview', 'points')
  const manifest = useImageManifest()
  const season = /^20(0[89]|1\d|2[0-2])$/.test(params?.[0] || '') ? params[0] : 'all'
  const setSeason = (s) => go('overview', ...(s === 'all' ? [] : [s]))
  const rem = useRemPx(); const scr = useScreen(); const low = useLowPower()
  if (error) return <ErrorBox error={error} />
  if (!data) return <div className="grid gap-4"><Skeleton className="h-72" /><Skeleton className="h-28" /><Skeleton className="h-96" /></div>
  const [ov, points] = data
  const S = season === 'all' ? null : ov.summary.find((x) => x.season === +season)
  return (
    <div className="grid gap-4 sm:gap-5 3xl:gap-7">
      <HeroBlock ov={ov} season={season} setSeason={setSeason} low={low} scr={scr} />
      <KpiRow ov={ov} S={S} />
      {S ? <SeasonSpotlight S={S} ov={ov} points={points} manifest={manifest} rem={rem} /> : <AllTime ov={ov} rem={rem} scr={scr} low={low} />}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3 3xl:gap-7">
        <Card className="lg:col-span-2"><Trends ov={ov} season={season} rem={rem} scr={scr} /></Card>
        <Card><TossResults ov={ov} season={season} rem={rem} /></Card>
      </div>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-5 3xl:gap-7">
        <Card className="lg:col-span-3"><Leaders ov={ov} season={season} manifest={manifest} /></Card>
        <Card className="flex flex-col lg:col-span-2"><Phases ov={ov} season={season} rem={rem} /></Card>
      </div>
      {!S && <Records ov={ov} />}
    </div>
  )
}

function HeroBlock({ ov, season, setSeason, low, scr }) {
  return (
    <section className="glass relative overflow-hidden rounded-3xl">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_20rem_at_80%_50%,#f5b70022,transparent_70%)]" />
      <div className="relative grid items-center gap-2 p-5 sm:p-7 lg:grid-cols-[1.25fr_1fr] 3xl:p-10">
        <div className="min-w-0">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">Indian Premier League · 15 seasons</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="mt-2 font-display text-[2rem] font-extrabold leading-[1.05] text-white xs:text-4xl sm:text-5xl 3xl:text-6xl">
            Every ball. Every run.<br /><span className="gold-text">In three dimensions.</span>
          </motion.h1>
          <p className="mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            {num(ov.totals.matches)} matches, {num(ov.totals.deliveries)} deliveries aur {ov.totals.players} players ka verified analysis, 2008 se 2022 tak.
          </p>
          <div className="mt-5">
            <div className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-slate-400">Season select karein</div>
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap">
              <Chip active={season === 'all'} onClick={() => setSeason('all')}>All-time</Chip>
              {ov.seasons.map((s) => <Chip key={s} active={season === String(s)} onClick={() => setSeason(String(s))}>{s}</Chip>)}
            </div>
          </div>
        </div>
        <div className="relative h-56 sm:h-72 lg:h-80 3xl:h-[30rem]">
          {low ? <div className="grid h-full place-items-center"><StaticBall /></div> : (
            <Suspense fallback={<div className="grid h-full place-items-center"><StaticBall /></div>}><Hero3D /></Suspense>
          )}
        </div>
      </div>
    </section>
  )
}

function KpiRow({ ov, S }) {
  const t = ov.totals
  const k = S
    ? [['Matches', S.matches, Swords], ['Runs', S.total_runs, Activity], ['Wickets', S.wickets, Target], ['Sixes', S.sixes, Flame], ['Fours', S.fours, Zap], ['Hundreds', S.hundreds, Medal]]
    : [['Matches', t.matches, Swords], ['Runs', t.runs, Activity], ['Wickets', t.wickets, Target], ['Sixes', t.sixes, Flame], ['Fours', t.fours, Zap], ['Hundreds', t.hundreds, Medal]]
  const colors = [GOLD, CYAN, '#ff5d73', '#ff9f43', '#7c8cff', '#3ddc97']
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6 3xl:gap-6">
      {k.map(([l, v, I], i) => <Kpi key={l} label={l} value={v} icon={I} accent={colors[i]} />)}
    </div>
  )
}

/* ---------------- ALL-TIME ---------------- */
function AllTime({ ov, rem, scr, low }) {
  const titles = useMemo(() => {
    const c = {}; ov.summary.forEach((s) => { c[s.champion] = (c[s.champion] || 0) + 1 })
    return Object.entries(c).sort((a, b) => b[1] - a[1])
  }, [ov])
  const titleOpt = {
    ...baseOption(rem), grid: { left: 4, right: 30, top: 8, bottom: 4, containLabel: true },
    xAxis: { type: 'value', show: false }, yAxis: { type: 'category', inverse: true, data: titles.map((t) => ov.teams[t[0]].code), ...axis(rem), axisLabel: { color: '#e8ecf8', fontWeight: 600, fontSize: rem * 0.8 } },
    tooltip: { ...baseOption(rem).tooltip, formatter: (p) => `${titles[p.dataIndex][0]}<br/><b>${p.value}</b> title${p.value > 1 ? 's' : ''}` },
    series: [{ type: 'bar', barWidth: '58%', data: titles.map(([t, v]) => ({ value: v, itemStyle: { borderRadius: [0, 8, 8, 0], color: gradBar(ov.teams[t].c1, ov.teams[t].c2) } })),
      label: { show: true, position: 'right', color: '#fff', fontWeight: 700, formatter: '{c} 🏆' } }],
  }
  return (
    <div className="grid gap-4 sm:gap-5 lg:grid-cols-3 3xl:gap-7">
      <Card className="lg:col-span-2">
        <Title icon={Layers3} hint="Har team ki har season ki jeet. Drag karke ghumao, scroll karke zoom karo.">3D Wins Landscape</Title>
        <WinsLandscape ov={ov} rem={rem} scr={scr} low={low} />
      </Card>
      <Card>
        <Title icon={Trophy} hint="2008–2022 ke champions">Titles by Franchise</Title>
        <Chart option={titleOpt} className="h-72 sm:h-80 lg:h-[26rem] 3xl:h-[36rem]" label="Titles per franchise bar chart" />
      </Card>
    </div>
  )
}

function WinsLandscape({ ov, rem, scr, low }) {
  const option = useMemo(() => {
    const teams = ACTIVE.filter((t) => ov.team_season.some((r) => r.team === t)).concat(['Deccan Chargers', 'Rising Pune Supergiant', 'Gujarat Lions', 'Pune Warriors', 'Kochi Tuskers Kerala'])
    const seasons = ov.seasons.map(String)
    const champ = Object.fromEntries(ov.summary.map((s) => [s.season, s.champion]))
    const data = ov.team_season.filter((r) => teams.includes(r.team)).map((r) => ({
      value: [seasons.indexOf(String(r.season)), teams.indexOf(r.team), r.wins],
      itemStyle: { color: ov.teams[r.team].c1, opacity: champ[r.season] === r.team ? 1 : 0.88 },
      raw: r, champ: champ[r.season] === r.team,
    }))
    const fs = Math.round(rem * 0.66)
    return {
      tooltip: { ...baseOption(rem).tooltip, formatter: (p) => { const r = p.data.raw; return `<b>${r.team}</b> · ${r.season}<br/>Wins: <b>${r.wins}</b> / ${r.matches}${p.data.champ ? '<br/>🏆 <b style="color:#f5b700">Champion</b>' : ''}` } },
      xAxis3D: { type: 'category', data: seasons, name: '', axisLabel: { color: '#8e98b5', fontSize: fs, interval: scr.phone ? 2 : 0 } },
      yAxis3D: { type: 'category', data: teams.map((t) => ov.teams[t].code), name: '', axisLabel: { color: '#cbd5e1', fontSize: fs } },
      zAxis3D: { type: 'value', name: 'Wins', nameTextStyle: { color: '#8e98b5', fontSize: fs }, axisLabel: { color: '#8e98b5', fontSize: fs } },
      grid3D: {
        boxWidth: 200, boxDepth: 150, boxHeight: 70,
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.25)' } }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }, axisPointer: { lineStyle: { color: GOLD } },
        environment: 'none',
        light: { main: { intensity: 1.25, shadow: !scr.phone && !low, shadowQuality: 'medium', alpha: 40, beta: 30 }, ambient: { intensity: 0.45 } },
        viewControl: { autoRotate: !low, autoRotateSpeed: 4, autoRotateAfterStill: 5, distance: scr.phone ? 360 : 310, alpha: 26, beta: 38, damping: 0.85, minDistance: 160, maxDistance: 480 },
        postEffect: { enable: !scr.phone && !low, bloom: { enable: false }, SSAO: { enable: true, radius: 2, intensity: 1.1 } },
        temporalSuperSampling: { enable: !scr.phone && !low },
      },
      series: [{ type: 'bar3D', data, shading: 'realistic', bevelSize: 0.35, bevelSmoothness: 4, barSize: 6.5,
        realisticMaterial: { roughness: 0.45, metalness: 0.1 },
        emphasis: { itemStyle: { color: GOLD }, label: { show: true, formatter: (p) => p.value[2], textStyle: { color: '#fff', fontSize: fs + 2, backgroundColor: 'rgba(0,0,0,.6)', padding: 4 } } } }],
    }
  }, [ov, rem, scr.phone, low])
  return <Chart3D option={option} className="h-[22rem] sm:h-[26rem] lg:h-[28rem] 3xl:h-[40rem]" label="3D bar chart of wins by team and season" />
}

/* ---------------- SEASON ---------------- */
function SeasonSpotlight({ S, ov, points, manifest, rem }) {
  const champ = ov.teams[S.champion]; const ru = ov.teams[S.runner_up]
  const table = points.filter((p) => p.season === S.season).sort((a, b) => a.position - b.position || b.won - a.won)
  const cap = (who, kind) => {
    const isO = kind === 'orange'
    const name = isO ? S.orange_cap : S.purple_cap; const slug = isO ? S.orange_cap_slug : S.purple_cap_slug; const team = isO ? S.orange_cap_team : S.purple_cap_team
    const val = isO ? `${num(S.orange_cap_runs)} runs` : `${S.purple_cap_wkts} wickets`; const c = isO ? '#ff8a1f' : '#a855f7'
    return (
      <TiltCard color={c} className="h-full">
        <button onClick={() => go('players', slug)} className="flex h-full w-full items-center gap-4 p-4 text-left sm:p-5 3xl:p-7">
          <PlayerAvatar player={{ n: name, s: slug, t: team }} manifest={manifest} teams={ov.teams} className="size-16 sm:size-20 3xl:size-28" />
          <div className="min-w-0">
            <div className="text-[0.7rem] font-bold uppercase tracking-[0.18em]" style={{ color: c }}>{isO ? 'Orange Cap' : 'Purple Cap'}</div>
            <div className="truncate font-display text-xl font-bold text-white sm:text-2xl 3xl:text-3xl">{name}</div>
            <div className="mt-0.5 flex items-center gap-2 text-sm text-slate-300"><TeamBadge team={team} teams={ov.teams} size="sm" /> {val}</div>
          </div>
        </button>
      </TiltCard>
    )
  }
  const facts = [
    ['Final', `${S.champion.split(' ').slice(-2).join(' ')} won by ${S.final_margin}`, S.final_venue],
    ['Highest score', S.highest_score, ''], ['Best bowling', S.best_bowling, ''],
    ['Most Player-of-Match', `${S.most_potm} (${S.most_potm_n})`, ''],
    ['Batting-first wins', `${S.bat_first_wins} of ${S.matches}`, ''], ['Toss winner won', pctf(S.toss_winner_won, S.matches, 0), ''],
    ['Fifties', S.fifties, ''], ['Played in', S.countries, ''],
  ]
  return (
    <>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3 3xl:gap-7">
        <TiltCard color={champ.c1} className="h-full">
          <div className="relative h-full overflow-hidden p-5 sm:p-6 3xl:p-8" style={{ background: `radial-gradient(30rem 16rem at 100% 0%, ${champ.c1}55, transparent 70%)` }}>
            <div className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-gold-400"><Crown className="size-4" /> {S.season} Champion</div>
            <div className="mt-3 flex items-center gap-3"><TeamBadge team={S.champion} teams={ov.teams} size="lg" /></div>
            <div className="mt-2 font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl 3xl:text-4xl">{S.champion}</div>
            <div className="mt-2 text-sm text-slate-300">Final vs <span className="font-semibold" style={{ color: ru.c1 }}>{S.runner_up}</span> · won by {S.final_margin}</div>
            <Trophy className="absolute -bottom-4 -right-4 size-32 text-white/[0.06]" />
          </div>
        </TiltCard>
        {cap(S, 'orange')}
        {cap(S, 'purple')}
      </div>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-5 3xl:gap-7">
        <Card className="lg:col-span-3">
          <Title icon={Medal} hint="League stage · 2 points per win, 1 per no-result. NRR source data mein nahi hai, isliye barabar points wali teams ko '=' rank diya hai.">Points Table {S.season}</Title>
          <div className="thin-scroll -mx-2 overflow-x-auto px-2">
            <table className="w-full min-w-[30rem] text-sm 3xl:text-base">
              <thead><tr className="text-left text-[0.7rem] uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-2 font-medium">#</th><th className="py-2 font-medium">Team</th><th className="px-1.5 py-2 text-center font-medium">P</th><th className="px-1.5 py-2 text-center font-medium">W</th><th className="px-1.5 py-2 text-center font-medium">L</th><th className="px-1.5 py-2 text-center font-medium">NR</th><th className="px-1.5 py-2 text-center font-medium">Pts</th><th className="py-2 text-right font-medium">Finish</th></tr></thead>
              <tbody>
                {table.map((r, i) => {
                  const tied = table.filter((x) => x.position === r.position).length > 1
                  return (
                    <motion.tr key={r.team} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }} className="border-t border-white/[0.06]">
                      <td className="py-2.5 pr-2 tabular-nums text-slate-400">{tied ? '=' : ''}{r.position}</td>
                      <td className="py-2.5"><TeamBadge team={r.team} teams={ov.teams} size="sm" showName /></td>
                      <td className="px-1.5 py-2.5 text-center tabular-nums">{r.played}</td><td className="px-1.5 py-2.5 text-center tabular-nums text-emerald-300">{r.won}</td>
                      <td className="px-1.5 py-2.5 text-center tabular-nums text-rose-300">{r.lost}</td><td className="px-1.5 py-2.5 text-center tabular-nums text-slate-400">{r.no_result}</td>
                      <td className="px-1.5 py-2.5 text-center font-bold tabular-nums text-white">{r.points}</td>
                      <td className="py-2.5 text-right"><FinishTag f={r.finish} /></td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <Title icon={SparkIcon}>Season Facts</Title>
          <dl className="grid grid-cols-1 gap-2 xs:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {facts.map(([k, v, s]) => (
              <div key={k} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <dt className="text-[0.68rem] uppercase tracking-wider text-slate-400">{k}</dt>
                <dd className="mt-0.5 font-medium text-white">{v}{s && <span className="block text-xs text-slate-400">{s}</span>}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  )
}
function FinishTag({ f }) {
  const s = { Champion: 'bg-gold-500/20 text-gold-300 border-gold-400/40', 'Runner-up': 'bg-slate-300/10 text-slate-200 border-slate-300/30', Playoffs: 'bg-cyan-400/10 text-cyan-200 border-cyan-300/30', League: 'border-transparent text-slate-500' }[f]
  return <span className={`inline-block rounded-full border px-2 py-0.5 text-[0.68rem] font-semibold ${s}`}>{f === 'Champion' ? '🏆 ' : ''}{f}</span>
}

/* ---------------- SHARED ---------------- */
function Trends({ ov, season, rem, scr }) {
  const [m, setM] = useState('runs')
  const xs = ov.summary.map((s) => s.season)
  const per = (s) => m === 'runs' ? +(s.total_runs / s.matches).toFixed(1) : m === 'sixes' ? +(s.sixes / s.matches).toFixed(2) : +(s.fifties + s.hundreds)
  const lab = { runs: 'Runs per match', sixes: 'Sixes per match', fifty: '50+ scores' }[m]
  const opt = {
    ...baseOption(rem),
    tooltip: { ...baseOption(rem).tooltip, trigger: 'axis' },
    grid: { left: 4, right: 8, top: 24, bottom: 4, containLabel: true },
    legend: { show: false },
    xAxis: { type: 'category', data: xs, ...axis(rem), axisLabel: { ...axis(rem).axisLabel, interval: scr.phone ? 1 : 0 } },
    yAxis: { type: 'value', ...axis(rem), min: 0 },
    series: [
      { name: lab, type: 'bar', barWidth: '55%', data: ov.summary.map((s) => ({ value: per(s), itemStyle: { borderRadius: [6, 6, 0, 0], color: String(s.season) === season ? gradBar('#fff1bf', GOLD) : gradBar('#7c8cffdd', '#7c8cff22') } })),
        label: { show: !scr.phone, position: 'top', color: '#cbd5e1', fontSize: rem * 0.62 } },
    ],
  }
  return (
    <>
      <Title icon={TrendingUp} hint="Season ke hisaab se scoring ka trend" right={<Tabs value={m} onChange={setM} tabs={[{ id: 'runs', label: 'Runs' }, { id: 'sixes', label: 'Sixes' }, { id: 'fifty', label: '50+' }]} />}>How the game evolved</Title>
      <Chart option={opt} className="h-64 sm:h-72 3xl:h-[28rem]" label={`${lab} by season`} />
    </>
  )
}

function TossResults({ ov, season, rem }) {
  const t = ov.toss[season]
  const opt = {
    ...baseOption(rem),
    tooltip: { ...baseOption(rem).tooltip, formatter: '{b}: <b>{c}</b> ({d}%)' },
    series: [
      { type: 'pie', radius: ['56%', '76%'], center: ['50%', '50%'], padAngle: 2, itemStyle: { borderRadius: 6 }, label: { show: false },
        data: [{ name: 'Chose to field', value: t.field, itemStyle: { color: CYAN } }, { name: 'Chose to bat', value: t.bat, itemStyle: { color: GOLD } }] },
      { type: 'pie', radius: ['0%', '44%'], center: ['50%', '50%'], label: { show: false }, itemStyle: { borderColor: '#050914', borderWidth: 2 },
        data: [{ name: 'Won by wickets (chasing)', value: t.wkt_wins, itemStyle: { color: '#3ddc97' } }, { name: 'Won by runs (defending)', value: t.runs_wins, itemStyle: { color: '#ff5d73' } }, ...(t.so ? [{ name: 'Super Over', value: t.so, itemStyle: { color: '#c084fc' } }] : [])] },
    ],
  }
  return (
    <>
      <Title icon={Coins} hint="Bahar ka ring: toss decision · andar: result type">Toss & Results</Title>
      <Chart option={opt} className="h-52 sm:h-56 3xl:h-80" label="Toss decision and result type donut" />
      <div className="mt-3 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl bg-white/[0.03] p-2.5"><div className="font-display text-xl font-bold text-white">{pctf(t.toss_won, t.n, 1)}</div><div className="text-[0.68rem] text-slate-400">Toss jeetne wale ne match jeeta</div></div>
        <div className="rounded-xl bg-white/[0.03] p-2.5"><div className="font-display text-xl font-bold text-white">{pctf(t.field, t.field + t.bat, 1)}</div><div className="text-[0.68rem] text-slate-400">Toss jeet ke fielding chuni</div></div>
        <div className="rounded-xl bg-white/[0.03] p-2.5"><div className="font-display text-xl font-bold text-emerald-300">{t.wkt_wins}</div><div className="text-[0.68rem] text-slate-400">Chase karke jeete</div></div>
        <div className="rounded-xl bg-white/[0.03] p-2.5"><div className="font-display text-xl font-bold text-rose-300">{t.runs_wins}</div><div className="text-[0.68rem] text-slate-400">Defend karke jeete</div></div>
      </div>
    </>
  )
}

function Phases({ ov, season, rem }) {
  const p = ov.phase[season]
  const names = ['Powerplay', 'Middle', 'Death']
  const rr = names.map((n) => +(p[n][0] / (p[n][1] / 6)).toFixed(2))
  const wpo = names.map((n) => +(p[n][2] / (p[n][1] / 6)).toFixed(3))
  const opt = {
    ...baseOption(rem), tooltip: { ...baseOption(rem).tooltip, trigger: 'axis' },
    grid: { left: 4, right: 4, top: 36, bottom: 4, containLabel: true },
    legend: { top: 0, textStyle: { color: '#aab3cc', fontSize: rem * 0.72 }, itemWidth: 12, itemHeight: 8 },
    xAxis: { type: 'category', data: ['Powerplay\nOv 1–6', 'Middle\nOv 7–15', 'Death\nOv 16–20'], ...axis(rem), axisLabel: { ...axis(rem).axisLabel, hideOverlap: false, lineHeight: rem * 1.1 } },
    yAxis: [{ type: 'value', ...axis(rem), name: '', min: 0 }, { type: 'value', ...axis(rem), splitLine: { show: false }, min: 0 }],
    series: [
      { name: 'Run rate', type: 'bar', barWidth: '45%', data: rr, itemStyle: { borderRadius: [8, 8, 0, 0], color: gradBar(GOLD, '#f5b70022') }, label: { show: true, position: 'top', color: '#fff', fontWeight: 700 } },
      { name: 'Wickets / over', type: 'line', yAxisIndex: 1, data: wpo, symbolSize: 9, lineStyle: { color: '#ff5d73', width: 3 }, itemStyle: { color: '#ff5d73' } },
    ],
  }
  return (<><Title icon={Activity} hint="Innings ke teen phases mein run rate aur wickets">Phase Analysis</Title><Chart option={opt} className="h-72 flex-1 sm:h-80 lg:min-h-80 3xl:min-h-[30rem]" label="Run rate and wickets per over by phase" /></>)
}

function Leaders({ ov, season, manifest }) {
  const [tab, setTab] = useState('bat')
  const L = ov.leaders[season][tab]
  const max = L[0]?.[3] || 1
  const sub = (r) => tab === 'bat' ? `${r[4]} inn · SR ${dec(r[5])} · Avg ${dec(r[6])}` : tab === 'bowl' ? `${r[4]} inn · Econ ${dec(r[5])} · Avg ${dec(r[6])}` : `${num(r[4])} balls faced`
  const unit = { bat: 'runs', bowl: 'wkts', six: 'sixes' }[tab]
  const col = { bat: '#ff8a1f', bowl: '#a855f7', six: '#38e1ff' }[tab]
  return (
    <>
      <Title icon={Medal} hint={season === 'all' ? 'All-time top 10' : `Season ${season} top 10`}
        right={<Tabs value={tab} onChange={setTab} tabs={[{ id: 'bat', label: 'Runs' }, { id: 'bowl', label: 'Wkts' }, { id: 'six', label: '6s' }]} />}>Leaderboard</Title>
      <ol className="grid gap-1.5">
        {L.map((r, i) => (
          <motion.li key={tab + r[1]} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.035 }}>
            <button onClick={() => go('players', r[1])} className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/[0.04]">
              <span className={`w-6 text-center font-display text-sm font-bold ${i < 3 ? 'text-gold-400' : 'text-slate-500'}`}>{i + 1}</span>
              <PlayerAvatar player={{ n: r[0], s: r[1], t: r[2] }} manifest={manifest} teams={ov.teams} className="size-9 text-xs 3xl:size-12" ring={false} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2"><span className="truncate font-medium text-white group-hover:text-gold-300">{r[0]}</span><TeamBadge team={r[2]} teams={ov.teams} size="sm" /></span>
                <span className="mt-1 block"><span className="block w-full max-w-[22rem]"><MiniBar v={r[3]} max={max} c={col} /></span></span>
                <span className="mt-0.5 block truncate text-[0.7rem] text-slate-400">{sub(r)}</span>
              </span>
              <span className="text-right"><span className="block font-display text-lg font-bold tabular-nums text-white">{num(r[3])}</span><span className="text-[0.65rem] uppercase text-slate-400">{unit}</span></span>
            </button>
          </motion.li>
        ))}
      </ol>
    </>
  )
}
const MiniBar = ({ v, max, c }) => <span className="block h-1 overflow-hidden rounded-full bg-white/[0.06]"><span className="block h-full rounded-full" style={{ width: `${(v / max) * 100}%`, background: `linear-gradient(90deg, ${c}55, ${c})` }} /></span>

function Records({ ov }) {
  const R = ov.records
  const block = (title, rows, render) => (
    <Card>
      <Title icon={Trophy}>{title}</Title>
      <ol className="grid gap-2">{rows.map((r, i) => <li key={i} className="flex items-center gap-3 rounded-xl bg-white/[0.02] px-3 py-2"><span className="w-5 font-display font-bold text-gold-400">{i + 1}</span>{render(r)}</li>)}</ol>
    </Card>
  )
  return (
    <div className="grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3 3xl:gap-7">
      {block('Highest Team Totals', R.highest_team, (r) => <><TeamBadge team={r[0]} teams={ov.teams} size="sm" /><span className="flex-1 truncate text-sm text-slate-300">vs {ov.teams[r[2]].code} · {r[3]}</span><b className="font-display text-lg text-white">{r[1]}</b></>)}
      {block('Highest Individual Scores', R.highest_ind, (r) => <><span className="flex-1 truncate text-sm"><button onClick={() => go('players', r[0].toLowerCase().replace(/[^a-z0-9]+/g, '-'))} className="font-medium text-white hover:text-gold-300">{r[0]}</button><span className="block text-xs text-slate-400">{r[2]} balls · vs {ov.teams[r[3]].code} · {r[4]}</span></span><b className="font-display text-lg text-white">{r[1]}</b></>)}
      {block('Best Bowling Figures', R.best_bowl, (r) => <><span className="flex-1 truncate text-sm"><button onClick={() => go('players', r[0].toLowerCase().replace(/[^a-z0-9]+/g, '-'))} className="font-medium text-white hover:text-gold-300">{r[0]}</button><span className="block text-xs text-slate-400">vs {ov.teams[r[2]].code} · {r[3]}</span></span><b className="font-display text-lg text-white">{r[1]}</b></>)}
    </div>
  )
}
