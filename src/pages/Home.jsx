import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Crown, Swords, Target, Flame, Activity, ChevronLeft, ChevronRight, CalendarRange, Layers } from 'lucide-react'
import { useApp } from '../App'
import { useData } from '../lib/data'
import { useLowPower, useRem, useScreen, navigate, setFilter, useInView } from '../lib/hooks'
import { aggregatePlayers, filterMatches, matchKpis, seasonLabel } from '../lib/agg'
import { base, ax, vgrad, ORANGE, GOLD } from '../lib/theme'
import { num, dec } from '../lib/format'
import { FilterBar } from '../components/Layout'
import { Section, Segmented, TeamChip, GrowBar } from '../components/ui'
import { TrophyIcon, BatIcon, BallIcon, StumpsIcon } from '../components/icons'
import PlayerPhoto from '../components/PlayerPhoto'
import TiltCard from '../components/TiltCard'
import Chart from '../components/Chart'
import DrumNumber from '../components/Drum'
import Sparkline from '../components/Sparkline'

const Stadium3D = lazy(() => import('../components/Stadium3D'))
const Trophy3D = lazy(() => import('../components/Trophy3D'))

function StadiumFallback() {
  return (
    <svg viewBox="0 0 800 400" className="size-full" aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs><radialGradient id="fg" cx="50%" cy="60%" r="60%"><stop offset="0" stopColor="#2aa35a" /><stop offset="1" stopColor="#0d3b24" /></radialGradient></defs>
      <ellipse cx="400" cy="300" rx="390" ry="150" fill="#0c1a52" /><ellipse cx="400" cy="300" rx="300" ry="105" fill="url(#fg)" />
      <ellipse cx="400" cy="300" rx="150" ry="55" fill="none" stroke="#fff" strokeOpacity=".5" strokeDasharray="8 8" /><rect x="388" y="270" width="24" height="60" fill="#d9b57c" />
    </svg>
  )
}
const TrophyFallback = () => <div className="grid size-full place-items-center"><TrophyIcon className="size-40 text-gold drop-shadow-[0_0_30px_#f8c548]" strokeWidth={1.1} /></div>

export default function Home() {
  const { idx, rows, M, filters, photos, openPicker } = useApp()
  const { data: extra } = useData('phase')
  const low = useLowPower(); const rem = useRem(); const scr = useScreen()
  const T = idx.teams
  const team = filters.team !== 'all' ? T[filters.team] : null
  const ms = useMemo(() => filterMatches(M, filters), [M, filters])
  const k = useMemo(() => matchKpis(ms, filters), [ms, filters])
  const agg = useMemo(() => aggregatePlayers(rows, idx, filters), [rows, idx, filters])
  const perSeason = useMemo(() => idx.seasons.map((s) => ({ s, k: matchKpis(filterMatches(M, { seasons: [s], team: filters.team }), { team: filters.team }) })), [M, idx, filters.team])
  const ctxLabel = `${seasonLabel(filters.seasons)} · ${team ? team.name : 'All teams'}`

  return (
    <div className="grid gap-14 sm:gap-20">
      {/* HERO */}
      <section className="relative -mx-4 overflow-hidden sm:-mx-6 lg:mx-0 lg:mt-6 lg:rounded-[2rem] lg:border lg:border-white/10">
        <div className="absolute inset-0">{low ? <StadiumFallback /> : <Suspense fallback={<StadiumFallback />}><Stadium3D /></Suspense>}</div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/40 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-night-950/85 via-night-950/20 to-transparent" />
        <div className="relative flex min-h-[32rem] flex-col justify-end px-5 pb-8 pt-24 sm:min-h-[36rem] sm:px-10 sm:pb-12 3xl:min-h-[46rem]">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-2xl">
            <div className="label flex items-center gap-2 text-orange-ipl"><span className="size-2 rounded-full bg-leather shadow-[0_0_10px_#d4262f]" />15 seasons · 950 matches · 653 players</div>
            <h1 className="mt-3 font-display text-[3.2rem] font-extrabold uppercase leading-[0.88] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,.6)] xs:text-[3.8rem] sm:text-[5rem] 3xl:text-[6.5rem]">
              IPL Analysis<br /><span className="bg-gradient-to-r from-[#ffd29a] via-orange-ipl to-[#ff4d2e] bg-clip-text text-transparent">Dashboard</span>
            </h1>
            <p className="mt-4 max-w-lg text-base text-slate-200 sm:text-lg">Every match, every player and every season of the IPL. Pick the seasons you care about and the whole dashboard follows.</p>
            <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3">
              <button onClick={openPicker} className="flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-b from-[#ffa45c] to-orange-ipl px-6 font-semibold text-night-950 shadow-[0_10px_30px_-8px_#ff7a1a] hover:brightness-110"><CalendarRange className="size-5" /> Choose seasons</button>
              <button onClick={() => navigate('players')} className="flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-night-950/40 px-6 font-semibold text-white backdrop-blur hover:border-white/50">Explore players <ArrowRight className="size-4" /></button>
            </div>
            <div className="pointer-events-auto mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-night-950/60 px-4 py-2 text-sm text-slate-200 backdrop-blur">
              <span className="size-2 animate-pulse rounded-full bg-turf" />Now viewing <b className="text-white">{ctxLabel}</b>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="-mt-8 grid gap-5 sm:-mt-12">
        <FilterBar meta={idx} filters={filters} onOpenSeasons={openPicker} />
        <Scoreboard k={k} team={team} perSeason={perSeason} filters={filters} />
      </div>

      <SeasonStory idx={idx} agg={agg} filters={filters} team={team} photos={photos} low={low} openPicker={openPicker} ms={ms} />
      <Insights k={k} team={team} phase={extra?.[0]} filters={filters} />
      <Leaders idx={idx} agg={agg} photos={photos} filters={filters} team={team} />
      <Trend idx={idx} perSeason={perSeason} filters={filters} team={team} rem={rem} scr={scr} />
    </div>
  )
}

/* ================= 3D SCOREBOARD KPIs ================= */
function Scoreboard({ k, team, perSeason, filters }) {
  const sel = filters.seasons
  const labels = perSeason.map((x) => x.s)
  const items = [
    { label: 'Matches', value: k.matches, icon: Swords, c: '#ff7a1a', sub: team ? `${k.wins} won · ${k.losses} lost${k.nr ? ` · ${k.nr} no result` : ''}` : k.so ? `${k.so} tie${k.so > 1 ? 's' : ''} settled by Super Over` : 'No Super Overs', series: perSeason.map((x) => x.k.matches) },
    { label: team ? 'Runs scored' : 'Runs', value: k.runs, icon: BatIcon, c: GOLD, sub: `${num(k.fours)} fours · ${k.matches ? dec(k.runs / k.matches, 0) : '–'} per match`, series: perSeason.map((x) => x.k.runs) },
    { label: team ? 'Wickets taken' : 'Wickets', value: k.wkts, icon: StumpsIcon, c: '#ff4d5a', sub: `${k.matches ? dec(k.wkts / k.matches, 1) : '–'} per match`, series: perSeason.map((x) => x.k.wkts) },
    { label: team ? 'Sixes hit' : 'Sixes', value: k.sixes, icon: Flame, c: '#5b8cff', sub: `${k.matches ? dec(k.sixes / k.matches, 1) : '–'} per match`, series: perSeason.map((x) => x.k.sixes) },
  ]
  return (
    <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4" style={{ perspective: 1400 }}>
      {items.map((it, i) => (
        <motion.div key={it.label} initial={{ rotateX: -70, opacity: 0, y: 30 }} whileInView={{ rotateX: 0, opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ delay: i * 0.12, type: 'spring', stiffness: 90, damping: 16 }} style={{ transformOrigin: 'top center' }}>
          <TiltCard glow={it.c} className="h-full rounded-3xl" max={10}>
            <div className="relative h-full overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6" style={{ background: `radial-gradient(18rem 9rem at 50% -2rem, ${it.c}40, transparent 70%), linear-gradient(180deg, #0c1a52, #050c2c)`, transformStyle: 'preserve-3d' }}>
              {/* floodlight bar */}
              <div className="absolute inset-x-6 top-0 h-[3px] rounded-b-full" style={{ background: it.c, boxShadow: `0 0 24px 4px ${it.c}` }} />
              <div className="flex items-center justify-between" style={{ transform: 'translateZ(40px)' }}>
                <span className="label" style={{ color: it.c }}>{it.label}</span>
                <span className="grid size-11 place-items-center rounded-2xl border border-white/10 shadow-lg" style={{ background: `linear-gradient(135deg, ${it.c}55, ${it.c}11)`, color: it.c }}><it.icon className="size-6" /></span>
              </div>
              <div className="digits mt-4 text-[2.6rem] text-white sm:text-[2.9rem] 3xl:text-[3.6rem]" style={{ transform: 'translateZ(60px)' }}><DrumNumber value={it.value} /></div>
              <div className="mt-2 truncate text-sm text-slate-300" style={{ transform: 'translateZ(30px)' }}>{it.sub}</div>
              <div className="mt-4 border-t border-white/[0.07] pt-3" style={{ transform: 'translateZ(20px)' }}>
                <Sparkline values={it.series} labels={labels} highlight={sel.length ? sel : []} color={it.c} className="h-10 w-full" />
                <div className="mt-1 flex justify-between text-[0.65rem] text-slate-500"><span>2008</span><span className="hidden sm:inline">{sel.length ? 'Gold = your seasons' : 'Per season'}</span><span>2022</span></div>
              </div>
            </div>
          </TiltCard>
        </motion.div>
      ))}
    </div>
  )
}

/* ================= SEASON STORY ================= */
function SeasonSwitcher({ idx, seasons, openPicker }) {
  const single = seasons.length === 1 ? seasons[0] : null
  const strip = useRef(null)
  useEffect(() => {
    const el = strip.current; if (!el) return
    const on = el.querySelector('[aria-pressed="true"]'); if (!on) return
    el.scrollTo({ left: on.offsetLeft - el.clientWidth / 2 + on.clientWidth / 2, behavior: 'smooth' })
  }, [seasons.join()]) // eslint-disable-line
  const go = (ys) => setFilter({ seasons: ys.length ? ys.join(',') : undefined, season: undefined })
  return (
    <div className="panel flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-center">
      <div className="flex items-center gap-2">
        <button onClick={() => go([])} aria-pressed={!seasons.length}
          className={`flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-semibold ${!seasons.length ? 'border-orange-ipl bg-orange-ipl/15 text-white' : 'border-white/10 text-slate-300 hover:border-white/30'}`}><Layers className="size-4" />All seasons</button>
        {single && <>
          <button onClick={() => single > 2008 && go([single - 1])} disabled={single === 2008} aria-label="Previous season" className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 text-white hover:border-white/30 disabled:opacity-30"><ChevronLeft className="size-5" /></button>
          <button onClick={() => single < 2022 && go([single + 1])} disabled={single === 2022} aria-label="Next season" className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 text-white hover:border-white/30 disabled:opacity-30"><ChevronRight className="size-5" /></button>
        </>}
      </div>
      <div ref={strip} className="no-scrollbar relative -mx-3 flex min-w-0 flex-1 gap-1 overflow-x-auto px-3 sm:mx-0 sm:px-0">
        {idx.seasons.map((y) => {
          const on = seasons.includes(y)
          return (
            <button key={y} onClick={() => go([y])} aria-pressed={on}
              className={`digits min-h-11 shrink-0 rounded-xl px-2.5 text-[1.15rem] transition-all ${on ? 'bg-gradient-to-b from-gold to-[#e0a020] text-night-950 shadow-[0_6px_20px_-6px_#f8c548]' : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'}`}>{y}</button>
          )
        })}
      </div>
      <button onClick={openPicker} className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-semibold text-slate-200 hover:border-orange-ipl/60 hover:text-white"><CalendarRange className="size-4 text-orange-ipl" />Pick multiple…</button>
    </div>
  )
}

function SeasonStory({ idx, agg, filters, team, photos, low, openPicker, ms }) {
  const T = idx.teams
  const sel = filters.seasons
  const sums = sel.length ? idx.summary.filter((s) => sel.includes(s.season)) : idx.summary
  const titleCount = {}; sums.forEach((s) => (titleCount[s.champion] = (titleCount[s.champion] || 0) + 1))
  const maxTitles = Math.max(...Object.values(titleCount))
  const leaders = Object.keys(titleCount).filter((t) => titleCount[t] === maxTitles).map(Number)
  const tied = leaders.length > 1
  // on a tie, feature the most recent of the joint leaders
  const featured = tied ? [...sums].reverse().find((s) => leaders.includes(s.champion)).champion : leaders[0]
  const single = sel.length === 1 ? sums[0] : null
  const hero = single ? T[single.champion] : T[featured]
  const list = [...agg.entries()]
  const topBat = [...list].sort((a, b) => b[1].runs - a[1].runs || (b[1].sr || 0) - (a[1].sr || 0))[0]
  const topBowl = [...list].sort((a, b) => b[1].wk - a[1].wk || (a[1].eco ?? 99) - (b[1].eco ?? 99))[0]
  const [ref, seen] = useInView('150px')
  const scope = seasonLabel(sel)

  const title = single ? `IPL ${single.season} champions` : sel.length ? `Champions · ${scope}` : 'Kings of the IPL'
  const insight = single
    ? `${T[single.champion].name} beat ${T[single.runner_up].name} by ${single.final_margin} in the final at ${single.final_venue}.`
    : tied
      ? `${leaders.length} teams share the most titles in ${scope} (${maxTitles} each): ${leaders.map((t) => T[t].name).join(', ')}. Tap any year to open that season's story.`
      : `${T[featured].name} won the most titles${sel.length ? ` in ${scope}` : ' across all 15 seasons'} (${maxTitles}). Tap any year to open that season's story.`

  return (
    <Section kicker="Season story" title={title} insight={insight}>
      <div className="grid gap-4">
        <SeasonSwitcher idx={idx} seasons={sel} openPicker={openPicker} />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* 3D trophy stage */}
          <div ref={ref} className="relative min-h-[26rem] overflow-hidden rounded-3xl border border-white/10 sm:min-h-[30rem]"
            style={{ background: `radial-gradient(30rem 22rem at 50% 30%, ${hero.c1}66, transparent 70%), radial-gradient(40rem 20rem at 50% 120%, #f8c54833, transparent 60%), linear-gradient(180deg, #0b1b55, #050c2c)` }}>
            <div className="absolute inset-x-0 bottom-0 h-24 bg-[radial-gradient(50%_60%_at_50%_100%,#f8c54833,transparent)]" />
            <div className="absolute inset-x-0 bottom-14 top-28 sm:bottom-16 sm:top-24 lg:left-[30%] lg:top-6">{seen && (low ? <TrophyFallback /> : <Suspense fallback={<TrophyFallback />}><Trophy3D key={hero.code} c1={hero.c1} c2={hero.c2} /></Suspense>)}</div>
            <div className="pointer-events-none absolute inset-x-0 top-0 p-5 sm:p-7">
              <div className="label flex items-center gap-2 text-gold"><Crown className="size-4" />{single ? `${single.season} champion` : tied ? `Latest champion · ${scope}` : sel.length ? 'Most titles in your seasons' : 'Most successful franchise'}</div>
              <motion.div key={hero.code + scope} initial={{ opacity: 0, y: 12, rotateX: -40 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.6 }}
                className="mt-2 max-w-[16ch] font-display text-[2.4rem] font-extrabold uppercase leading-[0.9] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,.7)] sm:text-[3rem]">{hero.name}</motion.div>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
              {single ? (
                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-200"><TeamChip team={T[single.champion]} /><span>beat</span><TeamChip team={T[single.runner_up]} /><span>· by {single.final_margin}</span></div>
              ) : (
                <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                  {[...sums].reverse().map((s) => (
                    <button key={s.season} onClick={() => setFilter({ seasons: String(s.season), season: undefined })} className="flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-night-950/70 px-3 py-2 backdrop-blur hover:border-gold/60">
                      <TrophyIcon className="size-4 text-gold" /><span className="digits text-lg text-white">{s.season}</span><TeamChip team={T[s.champion]} size="sm" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* caps + facts */}
          <div className="grid gap-4">
            <CapCard entry={topBat} kind="bat" idx={idx} photos={photos} team={team} scope={scope} single={!!single} />
            <CapCard entry={topBowl} kind="bowl" idx={idx} photos={photos} team={team} scope={scope} single={!!single} />
            <div className="grid grid-cols-3 gap-3">
              {[['Seasons', sel.length || 15], ['Matches', ms.length], [single ? 'Final margin' : 'Champions', single ? single.final_margin : Object.keys(titleCount).length]].map(([l, v]) => (
                <div key={l} className="panel p-3 text-center sm:p-4"><div className="digits text-[1.5rem] text-white sm:text-[1.9rem]">{v}</div><div className="text-[0.66rem] font-semibold uppercase tracking-wider text-slate-400">{l}</div></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  )
}

function CapCard({ entry, kind, idx, photos, team, scope, single }) {
  if (!entry) return null
  const T = idx.teams
  const p = idx.players[entry[0]], a = entry[1], c = kind === 'bat' ? '#ff8a1f' : '#a855f7'
  const label = team ? (kind === 'bat' ? `Top run-scorer · ${team.code}` : `Top wicket-taker · ${team.code}`) : single ? (kind === 'bat' ? 'Orange Cap' : 'Purple Cap') : kind === 'bat' ? `Most runs · ${scope}` : `Most wickets · ${scope}`
  return (
    <TiltCard glow={c} className="rounded-3xl" max={7}>
      <button onClick={() => navigate('player', p.s)} className="relative flex w-full items-center gap-4 overflow-hidden rounded-3xl border border-white/10 p-4 text-left sm:p-5"
        style={{ background: `radial-gradient(22rem 12rem at 0% 0%, ${c}38, transparent 70%), linear-gradient(180deg, #0c1a52, #050c2c)`, transformStyle: 'preserve-3d' }}>
        <div style={{ transform: 'translateZ(50px)' }}><PlayerPhoto p={p} team={T[a.lastTeam]} photos={photos} className="size-24 sm:size-28" rounded="rounded-2xl" /></div>
        <div className="min-w-0" style={{ transform: 'translateZ(35px)' }}>
          <div className="label flex items-center gap-1.5" style={{ color: c }}>{kind === 'bat' ? <BatIcon className="size-4" /> : <BallIcon className="size-4" />}{label}</div>
          <div className="mt-1 truncate font-display text-[1.6rem] font-bold uppercase leading-none text-white">{p.n}</div>
          <div className="digits mt-2 text-[2.5rem]" style={{ color: c }}><DrumNumber value={kind === 'bat' ? a.runs : a.wk} /><span className="ml-2 font-sans text-sm font-medium text-slate-300">{kind === 'bat' ? 'runs' : 'wickets'}</span></div>
          <div className="text-xs text-slate-400">{kind === 'bat' ? `Strike rate ${dec(a.sr)} · Average ${dec(a.avg)}` : `Economy ${dec(a.eco)} · Best ${a.best}`}</div>
        </div>
      </button>
    </TiltCard>
  )
}

/* ================= INSIGHTS ================= */
function Insights({ k, team, phase, filters }) {
  const chasePct = k.chaseGames ? (k.chaseWins / k.chaseGames) * 100 : null
  const defendPct = k.defendGames ? (k.defendWins / k.defendGames) * 100 : null
  const S = filters.seasons.length ? new Set(filters.seasons) : null
  let pp = null, death = null
  if (phase) {
    const acc = { Powerplay: [0, 0], Middle: [0, 0], Death: [0, 0] }
    if (team) phase.team.forEach(([s, t, ph, r, bl]) => { if (t === filters.team && (!S || S.has(s))) { const n = ['Powerplay', 'Middle', 'Death'][ph]; acc[n][0] += r; acc[n][1] += bl } })
    else Object.entries(phase.season).forEach(([s, v]) => { if (!S || S.has(+s)) for (const n in v) { acc[n][0] += v[n][0]; acc[n][1] += v[n][1] } })
    pp = acc.Powerplay[1] ? acc.Powerplay[0] / (acc.Powerplay[1] / 6) : null; death = acc.Death[1] ? acc.Death[0] / (acc.Death[1] / 6) : null
  }
  const tossPct = k.tossDecided ? (k.tossWinWon / k.tossDecided) * 100 : null
  const fieldPct = k.tossCount ? (k.fieldFirst / k.tossCount) * 100 : null
  const cards = team ? [
    { icon: Target, c: '#2fbf71', big: chasePct === null ? '–' : `${dec(chasePct, 0)}%`, title: 'Win rate when chasing', text: `${team.code} won ${k.chaseWins} of ${k.chaseGames} matches while chasing, and ${k.defendWins} of ${k.defendGames} (${dec(defendPct, 0)}%) when batting first.` },
    { icon: Flame, c: ORANGE, big: dec(death), title: 'Death-overs run rate', text: `${team.code} score ${dec(death)} runs per over in overs 16–20, compared with ${dec(pp)} in the powerplay.` },
    { icon: Activity, c: '#5b8cff', big: tossPct === null ? '–' : `${dec(tossPct, 0)}%`, title: 'Won after winning the toss', text: `${team.code} won ${k.tossWinWon} of the ${k.tossDecided} matches in which they won the toss, and chose to field first ${dec(fieldPct, 0)}% of the time.` },
  ] : [
    { icon: Target, c: '#2fbf71', big: chasePct === null ? '–' : `${dec(chasePct, 0)}%`, title: 'Chasing teams win', text: `Chasing sides won ${k.chaseWins} of ${k.decided} matches with a result, and captains chose to field first after winning the toss ${dec(fieldPct, 0)}% of the time.` },
    { icon: Flame, c: ORANGE, big: dec(death), title: 'Death-overs run rate', text: `Teams score ${dec(death)} runs per over in overs 16–20, against ${dec(pp)} in the powerplay. The last five overs often decide the game.` },
    { icon: Activity, c: '#5b8cff', big: k.firstInnsN ? dec(k.firstInnsSum / k.firstInnsN, 0) : '–', title: 'Average first-innings score', text: `Average total batting first (excluding rain-affected and no-result games). Toss winners went on to win ${dec(tossPct, 0)}% of matches, so the toss matters less than many think.` },
  ]
  return (
    <Section kicker="Key insights" title="What the data says" insight={`Three things that matter most for ${seasonLabel(filters.seasons).toLowerCase().startsWith('all') ? 'the full IPL history' : seasonLabel(filters.seasons)}${team ? ` · ${team.name}` : ''}.`}>
      <div className="grid gap-4 md:grid-cols-3" style={{ perspective: 1200 }}>
        {cards.map((c, i) => (
          <motion.div key={c.title} initial={{ opacity: 0, rotateY: -25, y: 20 }} whileInView={{ opacity: 1, rotateY: 0, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, type: 'spring', stiffness: 90, damping: 16 }}>
            <TiltCard glow={c.c} className="h-full rounded-[1.25rem]">
              <div className="panel relative h-full overflow-hidden p-6">
                <div className="absolute -right-10 -top-10 size-36 rounded-full opacity-25 blur-2xl" style={{ background: c.c }} />
                <c.icon className="size-6" style={{ color: c.c }} />
                <div className="digits mt-3 text-[3.4rem] text-white">{c.big}</div>
                <div className="mt-1 font-display text-xl font-bold uppercase text-white">{c.title}</div>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-slate-300">{c.text}</p>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

/* ================= LEADERS ================= */
function Leaders({ idx, agg, photos, filters, team }) {
  const T = idx.teams
  const list = [...agg.entries()]
  const bat = [...list].sort((a, b) => b[1].runs - a[1].runs).slice(0, 5)
  const bowl = [...list].sort((a, b) => b[1].wk - a[1].wk || (a[1].eco ?? 99) - (b[1].eco ?? 99)).slice(0, 5)
  const Board = ({ title, icon: I, items, kind, color }) => {
    const max = items[0]?.[1][kind === 'bat' ? 'runs' : 'wk'] || 1
    return (
      <div className="panel p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2"><I className="size-5" style={{ color }} /><h3 className="font-display text-xl font-bold uppercase text-white">{title}</h3></div>
        <ol className="grid gap-2">
          {items.map(([pi, a], i) => {
            const p = idx.players[pi]; const v = kind === 'bat' ? a.runs : a.wk
            return (
              <li key={pi}>
                <button onClick={() => navigate('player', p.s)} className="group flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white/[0.04]">
                  <span className={`digits w-7 text-center text-[1.6rem] ${i === 0 ? 'text-gold' : 'text-slate-500'}`}>{i + 1}</span>
                  <PlayerPhoto p={p} team={T[a.lastTeam]} photos={photos} className="size-12" rounded="rounded-xl" />
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-white group-hover:text-orange-ipl">{p.n}</span><GrowBar pct={(v / max) * 100} color={color} className="mt-1.5 h-1.5" /></span>
                  <span className="digits text-[1.8rem] text-white">{num(v)}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <button onClick={() => navigate('players', null, { seasons: filters.seasons.join(','), team: team?.code.toLowerCase(), sort: kind === 'bat' ? 'runs' : 'wk' })} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-orange-ipl hover:text-[#ffa45c]">View all players <ArrowRight className="size-4" /></button>
      </div>
    )
  }
  return (
    <Section kicker="Leaderboard" title="Top performers" insight={`${seasonLabel(filters.seasons)}${team ? ` · for ${team.name} only` : ''}. Tap a name to open the full player profile.`}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Board title="Most runs" icon={BatIcon} items={bat} kind="bat" color="#ff8a1f" />
        <Board title="Most wickets" icon={BallIcon} items={bowl} kind="bowl" color="#a855f7" />
      </div>
    </Section>
  )
}

/* ================= TREND ================= */
function Trend({ idx, perSeason, filters, team, rem, scr }) {
  const [metric, setMetric] = useState('runs')
  const S = filters.seasons
  const val = (k) => (team ? (metric === 'runs' ? k.wins : metric === 'sixes' ? k.sixes : k.runs / (k.matches || 1)) : metric === 'runs' ? k.runs / (k.matches || 1) : metric === 'sixes' ? k.sixes / (k.matches || 1) : k.matches)
  const labels = team ? { runs: 'Wins', sixes: 'Sixes hit', rpm: 'Runs per match' } : { runs: 'Runs per match', sixes: 'Sixes per match', rpm: 'Matches' }
  const opt = {
    ...base(rem),
    tooltip: { ...base(rem).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (v) => (Number.isInteger(v) ? v : v.toFixed(1)) },
    grid: { left: 8, right: 8, top: 28, bottom: 8, containLabel: true },
    xAxis: { type: 'category', data: idx.seasons, ...ax(rem), axisLabel: { ...ax(rem).axisLabel, interval: scr.phone ? 1 : 0 } },
    yAxis: { type: 'value', ...ax(rem), min: 0 },
    series: [{ name: labels[metric], type: 'bar', barWidth: '58%', data: perSeason.map(({ s, k }) => ({ value: +val(k).toFixed(2), itemStyle: { borderRadius: [8, 8, 0, 0], opacity: !S.length || S.includes(s) ? 1 : 0.35, color: S.includes(s) ? vgrad('#fff1c9', GOLD) : vgrad(team ? team.c1 : ORANGE, (team ? team.c1 : ORANGE) + '22') } })),
      label: { show: !scr.phone, position: 'top', color: '#cfd8f3', fontSize: rem * 0.68, formatter: (p) => (Number.isInteger(p.value) ? p.value : p.value.toFixed(metric === 'sixes' ? 1 : 0)) } }],
  }
  const opts = team ? [{ value: 'runs', label: 'Wins' }, { value: 'sixes', label: 'Sixes' }, { value: 'rpm', label: 'Runs/match' }] : [{ value: 'runs', label: 'Runs/match' }, { value: 'sixes', label: 'Sixes/match' }, { value: 'rpm', label: 'Matches' }]
  return (
    <Section kicker="Season by season" title={team ? `${team.code} through the years` : 'How the game evolved'} insight={team ? `${team.name}, season by season. Your selected seasons are shown in gold.` : '2018 was the highest-scoring season, with about 332 runs and 14.5 sixes per match. 2022 came second for sixes (14.4 per match). Your selected seasons are shown in gold.'} right={<Segmented options={opts} value={metric} onChange={setMetric} size="sm" />}>
      <div className="panel p-4 sm:p-6"><Chart option={opt} className="h-72 sm:h-80 3xl:h-[30rem]" label={labels[metric]} /></div>
    </Section>
  )
}
