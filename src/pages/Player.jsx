import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, RefreshCw, Lightbulb, Search, X, Award } from 'lucide-react'
import { useApp } from '../App'
import { useData } from '../lib/data'
import { useRem, useScreen, navigate } from '../lib/hooks'
import { playerDetail, aggregatePlayers, seasonLabel } from '../lib/agg'
import { base, ax, vgrad, ORANGE, GOLD } from '../lib/theme'
import { num, dec, overs } from '../lib/format'
import { FilterBar } from '../components/Layout'
import { Section, Stat, Segmented, TeamChip, Skeleton } from '../components/ui'
import { RoleIcon, BatIcon, BallIcon, StumpsIcon, TrophyIcon } from '../components/icons'
import PlayerPhoto from '../components/PlayerPhoto'
import Chart from '../components/Chart'

const DIS_C = { caught: '#5b8cff', bowled: '#ff4d5a', lbw: '#f8c548', 'run out': '#a78bfa', stumped: '#2fbf71', 'caught and bowled': '#38e1ff', 'hit wicket': '#ff9f43', 'retired out': '#94a3b8', 'obstructing the field': '#64748b' }
const PH = ['Powerplay', 'Middle', 'Death']

export default function Player() {
  const { idx, rows, filters, photos, route, openPicker } = useApp()
  const { data } = useData('players')
  const rem = useRem(); const scr = useScreen()
  const p = idx.bySlug[route.id] || idx.bySlug['v-kohli']
  const T = idx.teams
  const det = useMemo(() => playerDetail(rows, idx, p.i, filters), [rows, idx, p, filters])
  const career = useMemo(() => playerDetail(rows, idx, p.i, { seasons: [], team: 'all' }).agg, [rows, idx, p])
  const extra = data?.[0]?.find((x) => x.s === p.s)
  const a = det.agg
  const canBat = career.inn > 0, canBowl = career.binn > 0
  const [tabSel, setTab] = useState(null)
  const tab = tabSel || (p.r === 'Bowler' && canBowl ? 'bowl' : canBat ? 'bat' : 'bowl')
  const team = filters.team !== 'all' ? T[filters.team] : T[p.t]
  const ctx = `${seasonLabel(filters.seasons)} · ${filters.team !== 'all' ? `for ${T[filters.team].name}` : 'all teams'}`
  const none = a.inn === 0 && a.binn === 0

  return (
    <div className="grid gap-10 pt-6 sm:gap-14 sm:pt-8">
      <div className="grid gap-4">
        <button onClick={() => navigate('players')} className="flex w-fit items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white"><ArrowLeft className="size-4" /> All players</button>
        <FilterBar meta={idx} filters={filters} onOpenSeasons={openPicker} />
      </div>

      <section className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] 3xl:grid-cols-[minmax(0,30rem)_minmax(0,1fr)]">
        <FlipCard p={p} team={T[p.t]} photos={photos} career={career} idx={idx} />
        <div className="flex flex-col justify-center gap-5">
          <div>
            <div className="label flex items-center gap-2 text-orange-ipl"><RoleIcon role={p.r} className="size-4" />{p.r}</div>
            <h1 className="mt-2 font-display text-[3rem] font-extrabold uppercase leading-[0.9] text-white sm:text-[4rem] 3xl:text-[5rem]">{p.n}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-300">
              {p.n !== p.short && <span className="text-slate-400">Scorecard: {p.short} ·</span>}
              <span>{p.fs === p.ls ? p.fs : `${p.fs}–${p.ls}`}</span>
              {p.potm > 0 && <span className="flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-gold"><Award className="size-3.5" />{p.potm} Player of the Match</span>}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">{p.ts.map((t) => <button key={t} onClick={() => navigate('team', T[t].code.toLowerCase())}><TeamChip team={T[t]} /></button>)}</div>
          </div>
          <div className="text-sm text-slate-400">Showing <b className="text-white">{ctx}</b></div>
          {none ? <div className="panel p-6 text-slate-300">{p.n} did not play in this selection. Try different seasons or another team.</div> : (
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              {tab === 'bowl' ? <>
                <Stat label="Wickets" value={a.wk} icon={BallIcon} accent="#a855f7" sub={`${a.binn} innings`} />
                <Stat label="Economy" value={a.eco} decimals={2} accent="#ff4d5a" sub={`${overs(a.bb)} overs`} />
                <Stat label="Average" value={a.bavg} decimals={2} accent="#5b8cff" sub={`SR ${dec(a.bsr, 1)}`} />
                <Stat label="Best" value={a.best} accent={GOLD} sub={`${a.w4} × 4w · ${a.w5} × 5w`} />
              </> : <>
                <Stat label="Runs" value={a.runs} icon={BatIcon} sub={`${a.inn} innings`} />
                <Stat label="Average" value={a.avg} decimals={2} accent="#5b8cff" sub={`${a.inn - a.outs} not outs`} />
                <Stat label="Strike rate" value={a.sr} decimals={1} accent="#ff4d5a" sub={`${num(a.balls)} balls`} />
                <Stat label="Highest" value={a.hsStr} accent={GOLD} sub={`${a.h100} × 100 · ${a.f50} × 50`} />
              </>}
            </div>
          )}
        </div>
      </section>

      {!none && (
        <>
          {canBat && canBowl && <div className="flex justify-center"><Segmented value={tab} onChange={setTab} options={[{ value: 'bat', label: 'Batting', icon: <BatIcon className="size-4" /> }, { value: 'bowl', label: 'Bowling', icon: <BallIcon className="size-4" /> }]} /></div>}
          {tab === 'bat' ? <BatView p={p} a={a} det={det} extra={extra} filters={filters} team={team} T={T} rem={rem} scr={scr} /> : <BowlView p={p} a={a} det={det} extra={extra} filters={filters} team={team} T={T} rem={rem} scr={scr} />}
        </>
      )}
      <Compare p={p} idx={idx} rows={rows} filters={filters} photos={photos} />
    </div>
  )
}

/* ---------- 3D flip card: front = portrait, back = career at a glance ---------- */
function FlipCard({ p, team, photos, career, idx }) {
  const [flip, setFlip] = useState(false)
  return (
    <div className="mx-auto w-full max-w-[22rem] 3xl:max-w-[30rem]" style={{ perspective: 1400 }}>
      <motion.div animate={{ rotateY: flip ? 180 : 0 }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }} style={{ transformStyle: 'preserve-3d' }} className="relative aspect-[3/4]">
        <div className="absolute inset-0 overflow-hidden rounded-3xl border border-white/15 shadow-[0_40px_80px_-30px_#000]" style={{ backfaceVisibility: 'hidden', background: `linear-gradient(165deg, ${team.c1}, #06103a 80%)` }}>
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(115deg, #fff 0 2px, transparent 2px 16px)' }} />
          <PlayerPhoto p={p} team={team} photos={photos} className="absolute inset-x-0 bottom-0 mx-auto h-[80%] w-auto aspect-square" rounded="rounded-none" showCredit />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-night-950 via-night-950/70 to-transparent" />
          <div className="absolute left-4 top-4"><TeamChip team={team} size="lg" /></div>
          <div className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-night-950/60 text-orange-ipl backdrop-blur"><RoleIcon role={p.r} className="size-6" /></div>
          <div className="absolute inset-x-5 bottom-5">
            <div className="font-display text-[2rem] font-extrabold uppercase leading-none text-white">{p.n}</div>
            <div className="mt-2 flex gap-4 text-sm text-slate-200"><span><b className="digits text-xl text-white">{num(career.runs)}</b> runs</span><span><b className="digits text-xl text-white">{career.wk}</b> wkts</span><span><b className="digits text-xl text-white">{career.ct}</b> catches</span></div>
          </div>
        </div>
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl border border-white/15 bg-night-900 p-6" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: `radial-gradient(20rem 16rem at 100% 0%, ${team.c1}55, transparent 70%), #0a1440` }}>
          <div className="label text-orange-ipl">Career at a glance</div>
          <div className="mt-1 font-display text-2xl font-bold uppercase text-white">{p.n}</div>
          <dl className="mt-4 grid flex-1 grid-cols-2 content-start gap-x-4 gap-y-3 text-sm">
            {[['Seasons', career.seasons.size], ['Teams', p.ts.length], ['Runs', num(career.runs)], ['Highest', career.hsStr], ['Strike rate', dec(career.sr, 1)], ['Sixes', career.s6],
              ['Wickets', career.wk], ['Best bowling', career.best], ['Economy', dec(career.eco)], ['Catches', career.ct], ['Player of Match', p.potm], ['Last team', idx.teams[p.t].code]].map(([k, v]) => (
              <div key={k} className="border-b border-white/[0.07] pb-2"><dt className="text-[0.68rem] uppercase tracking-wider text-slate-400">{k}</dt><dd className="digits text-[1.5rem] text-white">{v}</dd></div>
            ))}
          </dl>
        </div>
      </motion.div>
      <button onClick={() => setFlip((f) => !f)} className="mx-auto mt-3 flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm font-semibold text-slate-200 hover:border-orange-ipl/60 hover:text-white">
        <RefreshCw className="size-4" /> {flip ? 'Show photo' : 'Flip card'}
      </button>
    </div>
  )
}

/* ---------- Batting ---------- */
function BatView({ p, a, det, extra, filters, team, T, rem, scr }) {
  const ss = det.seasons.filter(([, x]) => x.inn > 0)
  const bestSeason = [...ss].sort((x, y) => y[1].runs - x[1].runs)[0]
  const ph = PH.map((n) => extra?.bph?.[n] || [0, 0])
  const phSR = ph.map(([r, b]) => (b ? (r / b) * 100 : 0))
  const fav = extra?.bvs?.[0]
  const tips = [
    bestSeason && `Best season ${bestSeason[0]}: ${num(bestSeason[1].runs)} runs @ SR ${dec(bestSeason[1].sr, 1)}${filters.team !== 'all' ? ` (for ${T[filters.team].code})` : ''}.`,
    extra && `Career strike rate: ${dec(phSR[0], 0)} in the powerplay, ${dec(phSR[1], 0)} in the middle overs and ${dec(phSR[2], 0)} at the death.`,
    fav && `Most runs against ${fav[0]}: ${num(fav[1])} runs off ${num(fav[2])} balls.`,
  ].filter(Boolean)
  const opt = {
    ...base(rem), tooltip: { ...base(rem).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { top: 0, right: 0, textStyle: { color: '#9fb0d9' }, itemWidth: 12, itemHeight: 8 },
    grid: { left: 8, right: 8, top: 36, bottom: 8, containLabel: true },
    xAxis: { type: 'category', data: ss.map(([s]) => s), ...ax(rem) },
    yAxis: [{ type: 'value', ...ax(rem), min: 0 }, { type: 'value', ...ax(rem), splitLine: { show: false }, min: 0 }],
    series: [
      { name: 'Runs', type: 'bar', barMaxWidth: 38, data: ss.map(([s, x]) => ({ value: x.runs, itemStyle: { borderRadius: [8, 8, 0, 0], color: filters.seasons.includes(s) ? vgrad('#fff1c9', GOLD) : vgrad(team.c1, team.c1 + '22') } })), label: { show: !scr.phone, position: 'top', color: '#cfd8f3', fontSize: rem * 0.68 } },
      { name: 'Strike rate', type: 'line', yAxisIndex: 1, smooth: true, symbolSize: 8, data: ss.map(([, x]) => +dec(x.sr, 1)), lineStyle: { color: ORANGE, width: 3 }, itemStyle: { color: ORANGE } },
    ],
  }
  return (
    <div className="grid gap-10 sm:gap-14">
      <Tips tips={tips} />
      <Section kicker="Season by season" title="Runs every season" insight={`Bars show runs, the line shows strike rate${filters.team !== 'all' ? ` (for ${T[filters.team].name} only)` : ''}. Your selected seasons are in gold.`}>
        <div className="panel p-4 sm:p-6"><Chart option={opt} className="h-72 sm:h-80 3xl:h-[30rem]" label="Runs by season" /></div>
      </Section>
      {extra && <CareerSplits title="How he scores" phaseVals={phSR} phaseLabel="Strike rate" dis={extra.dis} disTitle="How he gets out" rem={rem} good="high" />}
    </div>
  )
}

/* ---------- Bowling ---------- */
function BowlView({ p, a, det, extra, filters, team, T, rem, scr }) {
  const ss = det.seasons.filter(([, x]) => x.binn > 0)
  const bestSeason = [...ss].sort((x, y) => y[1].wk - x[1].wk || x[1].eco - y[1].eco)[0]
  const ph = PH.map((n) => extra?.wph?.[n] || [0, 0, 0])
  const phEco = ph.map(([r, b]) => (b ? r / (b / 6) : 0))
  const fav = extra?.wvs?.find((r) => r[1] > 0)
  const tips = [
    bestSeason && `Best season ${bestSeason[0]}: ${bestSeason[1].wk} wickets @ economy ${dec(bestSeason[1].eco)}.`,
    extra && `Career economy: ${dec(phEco[0])} in the powerplay, ${dec(phEco[1])} in the middle overs and ${dec(phEco[2])} at the death. Most wickets come in the ${PH[ph.map((x) => x[2]).indexOf(Math.max(...ph.map((x) => x[2])))].toLowerCase()} phase.`,
    fav && `Most wickets against ${fav[0]}: ${fav[1]}.`,
  ].filter(Boolean)
  const opt = {
    ...base(rem), tooltip: { ...base(rem).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { top: 0, right: 0, textStyle: { color: '#9fb0d9' }, itemWidth: 12, itemHeight: 8 },
    grid: { left: 8, right: 8, top: 36, bottom: 8, containLabel: true },
    xAxis: { type: 'category', data: ss.map(([s]) => s), ...ax(rem) },
    yAxis: [{ type: 'value', ...ax(rem), min: 0, minInterval: 1 }, { type: 'value', ...ax(rem), splitLine: { show: false }, min: 0 }],
    series: [
      { name: 'Wickets', type: 'bar', barMaxWidth: 38, data: ss.map(([s, x]) => ({ value: x.wk, itemStyle: { borderRadius: [8, 8, 0, 0], color: filters.seasons.includes(s) ? vgrad('#fff1c9', GOLD) : vgrad('#a855f7', '#a855f722') } })), label: { show: !scr.phone, position: 'top', color: '#cfd8f3', fontSize: rem * 0.68 } },
      { name: 'Economy', type: 'line', yAxisIndex: 1, smooth: true, symbolSize: 8, data: ss.map(([, x]) => +dec(x.eco)), lineStyle: { color: ORANGE, width: 3 }, itemStyle: { color: ORANGE } },
    ],
  }
  return (
    <div className="grid gap-10 sm:gap-14">
      <Tips tips={tips} />
      <Section kicker="Season by season" title="Wickets every season" insight={`Bars show wickets, the line shows economy${filters.team !== 'all' ? ` (for ${T[filters.team].name} only)` : ''}. Your selected seasons are in gold.`}>
        <div className="panel p-4 sm:p-6"><Chart option={opt} className="h-72 sm:h-80 3xl:h-[30rem]" label="Wickets by season" /></div>
      </Section>
      {extra && <CareerSplits title="Where he bowls" phaseVals={phEco} phaseLabel="Economy" dis={extra.wk} disTitle="How he takes wickets" rem={rem} good="low" />}
    </div>
  )
}

function Tips({ tips }) {
  if (!tips.length) return null
  return (
    <div className="panel grid gap-3 p-5 sm:p-6">
      <div className="label flex items-center gap-2 text-gold"><Lightbulb className="size-4" /> Quick insights</div>
      <ul className="grid gap-2.5 md:grid-cols-3 md:gap-5">{tips.map((t) => <li key={t} className="text-[0.95rem] leading-relaxed text-slate-200">{t}</li>)}</ul>
    </div>
  )
}

function CareerSplits({ title, phaseVals, phaseLabel, dis, disTitle, rem, good }) {
  const entries = Object.entries(dis || {}).filter(([k]) => k !== 'not out').sort((a, b) => b[1] - a[1])
  const phaseOpt = {
    ...base(rem), tooltip: { ...base(rem).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (v) => dec(v) },
    grid: { left: 8, right: 8, top: 28, bottom: 8, containLabel: true },
    xAxis: { type: 'category', data: ['Powerplay\n1–6', 'Middle\n7–15', 'Death\n16–20'], ...ax(rem), axisLabel: { ...ax(rem).axisLabel, hideOverlap: false, lineHeight: rem * 1.15 } },
    yAxis: { type: 'value', ...ax(rem), min: 0 },
    series: [{ name: phaseLabel, type: 'bar', barWidth: '46%', data: phaseVals.map((v, i) => ({ value: +v.toFixed(2), itemStyle: { borderRadius: [10, 10, 0, 0], color: vgrad(['#2fbf71', GOLD, '#ff4d5a'][i], '#ffffff08') } })), label: { show: true, position: 'top', color: '#fff', fontWeight: 700, fontSize: rem * 0.85, formatter: (x) => dec(x.value, good === 'low' ? 2 : 1) } }],
  }
  const disOpt = {
    ...base(rem), tooltip: { ...base(rem).tooltip, formatter: '{b}: <b>{c}</b> ({d}%)' },
    legend: { orient: 'vertical', right: 0, top: 'middle', textStyle: { color: '#cfd8f3', fontSize: rem * 0.78 }, itemWidth: 10, itemHeight: 10, icon: 'circle' },
    series: [{ type: 'pie', radius: ['52%', '78%'], center: ['32%', '50%'], padAngle: 2, itemStyle: { borderRadius: 6 }, label: { show: false }, data: entries.map(([k, v]) => ({ name: k, value: v, itemStyle: { color: DIS_C[k] || '#94a3b8' } })) }],
  }
  return (
    <Section kicker="Career · all teams" title={title} insight={good === 'high' ? 'Strike rate in each phase of the innings (higher is better), and how he gets out.' : 'Economy in each phase of the innings (lower is better), and how he takes wickets.'}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel p-4 sm:p-6"><h3 className="mb-2 font-display text-lg font-bold uppercase text-white">{phaseLabel} by phase</h3><Chart option={phaseOpt} className="h-64 sm:h-72 3xl:h-96" label={`${phaseLabel} by phase`} /></div>
        <div className="panel p-4 sm:p-6"><h3 className="mb-2 font-display text-lg font-bold uppercase text-white">{disTitle}</h3>{entries.length ? <Chart option={disOpt} className="h-64 sm:h-72 3xl:h-96" label={disTitle} /> : <p className="py-16 text-center text-slate-400">No data</p>}</div>
      </div>
    </Section>
  )
}

/* ---------- Compare ---------- */
function Compare({ p, idx, rows, filters, photos }) {
  const [other, setOther] = useState(null); const [q, setQ] = useState(''); const [open, setOpen] = useState(false)
  const agg = useMemo(() => aggregatePlayers(rows, idx, filters), [rows, idx, filters])
  const sugg = useMemo(() => {
    const s = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return idx.players.filter((x) => x.i !== p.i && agg.has(x.i) && (!s.length || s.every((w) => (x.n + ' ' + x.short).toLowerCase().includes(w)))).slice(0, 8)
  }, [q, idx, p, agg])
  const A = agg.get(p.i), B = other ? agg.get(other.i) : null
  const rowsDef = [['Runs', (x) => x.runs, 0], ['Batting average', (x) => x.avg, 2], ['Strike rate', (x) => x.sr, 1], ['Highest', (x) => x.hsStr, 's'], ['50s / 100s', (x) => `${x.f50}/${x.h100}`, 's'], ['Sixes', (x) => x.s6, 0],
    ['Wickets', (x) => x.wk, 0], ['Economy', (x) => x.eco, 2, true], ['Best bowling', (x) => x.best, 's'], ['Catches', (x) => x.ct, 0]]
  const T = idx.teams
  return (
    <Section kicker="Head to head" title="Compare players" insight="Pick any other player. Both are measured on the same seasons and team filter, and the better number is highlighted.">
      <div className="panel p-4 sm:p-6">
        <div className="relative mx-auto max-w-xl">
          <label className="flex min-h-12 items-center gap-2 rounded-xl border border-white/10 bg-night-950/70 px-3.5 focus-within:border-orange-ipl">
            <Search className="size-5 text-orange-ipl" />
            <input value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true) }} placeholder={`Compare ${p.n} with…`} className="h-12 w-full bg-transparent text-[16px] text-white placeholder:text-slate-500 focus:outline-none" />
            {(q || other) && <button onClick={() => { setQ(''); setOther(null) }} aria-label="Clear" className="grid size-9 place-items-center text-slate-400"><X className="size-4" /></button>}
          </label>
          {open && sugg.length > 0 && (
            <ul className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-night-900/95 p-1 shadow-2xl backdrop-blur-xl">
              {sugg.map((x) => <li key={x.s}><button onClick={() => { setOther(x); setQ(x.n); setOpen(false) }} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-white/[0.06]">
                <PlayerPhoto p={x} team={T[x.t]} photos={photos} className="size-9" rounded="rounded-lg" /><span className="flex-1 truncate text-white">{x.n}</span><TeamChip team={T[x.t]} size="sm" /></button></li>)}
            </ul>
          )}
        </div>
        {A && (
          <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-3 sm:gap-6">
            <Head x={p} T={T} photos={photos} />
            <span className="digits self-center text-2xl text-slate-500">VS</span>
            {other ? <Head x={other} T={T} photos={photos} /> : <div className="grid place-items-center gap-2 text-center text-sm text-slate-400"><div className="grid size-20 place-items-center rounded-2xl border border-dashed border-white/20 sm:size-24">?</div>Pick a player</div>}
          </div>
        )}
        {A && B && (
          <table className="mx-auto mt-6 w-full max-w-3xl text-[0.95rem]">
            <tbody>{rowsDef.map(([l, f, d, low]) => {
              const x = f(A), y = f(B), n = d !== 's' && Number.isFinite(x) && Number.isFinite(y)
              const xw = n && (low ? x < y : x > y), yw = n && (low ? y < x : y > x)
              const show = (v) => (d === 's' ? v : d ? dec(v, d) : num(v))
              return <tr key={l} className="border-t border-white/[0.07]">
                <td className={`digits py-2.5 text-left text-[1.4rem] ${xw ? 'text-orange-ipl' : 'text-white'}`}>{show(x)}</td>
                <td className="py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">{l}</td>
                <td className={`digits py-2.5 text-right text-[1.4rem] ${yw ? 'text-orange-ipl' : 'text-white'}`}>{show(y)}</td></tr>
            })}</tbody>
          </table>
        )}
      </div>
    </Section>
  )
}
const Head = ({ x, T, photos }) => (
  <button onClick={() => navigate('player', x.s)} className="flex min-w-0 flex-col items-center gap-2 text-center">
    <PlayerPhoto p={x} team={T[x.t]} photos={photos} className="size-20 sm:size-24" rounded="rounded-2xl" />
    <span className="w-full truncate font-display text-lg font-bold uppercase text-white">{x.n}</span>
  </button>
)
