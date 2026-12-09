import { lazy, Suspense, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Crown, Swords, Target, Flame, Activity } from 'lucide-react'
import { useApp } from '../App'
import { useData } from '../lib/data'
import { useLowPower, useRem, useScreen, navigate, setFilter } from '../lib/hooks'
import { aggregatePlayers, filterMatches, matchKpis } from '../lib/agg'
import { base, ax, vgrad, ORANGE, GOLD } from '../lib/theme'
import { num, dec } from '../lib/format'
import { FilterBar } from '../components/Layout'
import { Section, Stat, Segmented, TeamChip, GrowBar } from '../components/ui'
import { TrophyIcon, BatIcon, BallIcon, StumpsIcon } from '../components/icons'
import PlayerPhoto from '../components/PlayerPhoto'
import TiltCard from '../components/TiltCard'
import Chart from '../components/Chart'

const Stadium3D = lazy(() => import('../components/Stadium3D'))

function StadiumFallback() {
  return (
    <svg viewBox="0 0 800 400" className="size-full" aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs><radialGradient id="fg" cx="50%" cy="60%" r="60%"><stop offset="0" stopColor="#2aa35a" /><stop offset="1" stopColor="#0d3b24" /></radialGradient></defs>
      <ellipse cx="400" cy="300" rx="390" ry="150" fill="#0c1a52" /><ellipse cx="400" cy="300" rx="300" ry="105" fill="url(#fg)" />
      <ellipse cx="400" cy="300" rx="150" ry="55" fill="none" stroke="#fff" strokeOpacity=".5" strokeDasharray="8 8" /><rect x="388" y="270" width="24" height="60" fill="#d9b57c" />
    </svg>
  )
}

export default function Home() {
  const { idx, rows, M, filters, photos } = useApp()
  const { data: extra } = useData('phase')
  const low = useLowPower(); const rem = useRem(); const scr = useScreen()
  const T = idx.teams
  const team = filters.team !== 'all' ? T[filters.team] : null
  const ms = useMemo(() => filterMatches(M, filters), [M, filters])
  const k = useMemo(() => matchKpis(ms, filters), [ms, filters])
  const agg = useMemo(() => aggregatePlayers(rows, idx, filters), [rows, idx, filters])
  const ctxLabel = `${filters.season === 'all' ? 'All seasons' : `IPL ${filters.season}`} · ${team ? team.name : 'All teams'}`

  return (
    <div className="grid gap-12 sm:gap-16">
      {/* HERO */}
      <section className="relative -mx-4 overflow-hidden sm:-mx-6 lg:mx-0 lg:mt-6 lg:rounded-[2rem] lg:border lg:border-white/10">
        <div className="absolute inset-0">
          {low ? <StadiumFallback /> : <Suspense fallback={<StadiumFallback />}><Stadium3D /></Suspense>}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/40 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-night-950/85 via-night-950/20 to-transparent" />
        <div className="relative flex min-h-[30rem] flex-col justify-end px-5 pb-8 pt-24 sm:min-h-[34rem] sm:px-10 sm:pb-12 3xl:min-h-[46rem]">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-2xl">
            <div className="label flex items-center gap-2 text-orange-ipl"><span className="size-2 rounded-full bg-leather shadow-[0_0_10px_#d4262f]" />15 seasons · 2008 – 2022</div>
            <h1 className="mt-3 font-display text-[3.2rem] font-extrabold uppercase leading-[0.88] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,.6)] xs:text-[3.8rem] sm:text-[5rem] 3xl:text-[6.5rem]">
              IPL Analysis<br /><span className="bg-gradient-to-r from-[#ffd29a] via-orange-ipl to-[#ff4d2e] bg-clip-text text-transparent">Dashboard</span>
            </h1>
            <p className="mt-4 max-w-lg text-base text-slate-200 sm:text-lg">Har match, har player aur har season ka verified data. Upar filter lagao aur story khud samne aa jayegi.</p>
            <div className="pointer-events-auto mt-6 flex flex-wrap gap-3">
              <button onClick={() => navigate('players')} className="flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-b from-[#ffa45c] to-orange-ipl px-6 font-semibold text-night-950 shadow-[0_10px_30px_-8px_#ff7a1a] hover:brightness-110">Explore players <ArrowRight className="size-4" /></button>
              <button onClick={() => navigate('teams')} className="flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-night-950/40 px-6 font-semibold text-white backdrop-blur hover:border-white/50">Team rivalries</button>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="-mt-6 grid gap-4 sm:-mt-10">
        <FilterBar meta={idx} filters={filters} />
        <div className="flex items-center gap-2 text-sm text-slate-400">Showing <b className="font-semibold text-white">{ctxLabel}</b></div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Stat label="Matches" value={k.matches} icon={Swords} sub={team ? `${k.wins} won · ${k.losses} lost${k.nr ? ` · ${k.nr} NR` : ''}` : `${k.so} decided by Super Over`} />
          <Stat label={team ? 'Runs scored' : 'Runs'} value={k.runs} icon={BatIcon} accent={GOLD} sub={`${num(k.fours)} fours`} />
          <Stat label={team ? 'Wickets taken' : 'Wickets'} value={k.wkts} icon={StumpsIcon} accent="#ff4d5a" />
          <Stat label={team ? 'Sixes hit' : 'Sixes'} value={k.sixes} icon={Flame} accent="#5b8cff" sub={k.matches ? `${dec(k.sixes / k.matches, 1)} per match` : ''} />
        </div>
      </div>

      {filters.season === 'all' ? <ChampionsRoll idx={idx} team={team} /> : <SeasonStory idx={idx} agg={agg} filters={filters} team={team} photos={photos} />}

      <Insights k={k} team={team} phase={extra?.[0]} filters={filters} />

      <Leaders idx={idx} agg={agg} photos={photos} filters={filters} team={team} />

      <Trend idx={idx} M={M} filters={filters} team={team} rem={rem} scr={scr} />
    </div>
  )
}

/* ---------- Champions roll (all seasons) ---------- */
function ChampionsRoll({ idx, team }) {
  const T = idx.teams
  const titles = {}; idx.summary.forEach((s) => (titles[s.champion] = (titles[s.champion] || 0) + 1))
  return (
    <Section kicker="Hall of fame" title="15 Champions" insight={team ? `${team.name} ne ${titles[idx.teams.indexOf(team)] || 0} title${(titles[idx.teams.indexOf(team)] || 0) === 1 ? '' : 's'} jeete. Unke saal highlight kiye gaye hain. Kisi bhi saal pe tap karke us season ki poori story dekho.` : 'Mumbai Indians (5) aur Chennai Super Kings (4) ne milke 15 mein se 9 titles jeete. Kisi bhi saal pe tap karke us season ki story dekho.'}>
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 lg:grid-cols-8 xl:grid-cols-[repeat(15,minmax(0,1fr))]">
        {[...idx.summary].reverse().map((s, i) => {
          const c = T[s.champion]; const dim = team && T[s.champion] !== team
          return (
            <motion.button key={s.season} onClick={() => setFilter({ season: s.season })} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}
              className={`group relative flex w-28 shrink-0 snap-start flex-col items-center gap-2 overflow-hidden rounded-2xl border border-white/10 px-2 pb-3 pt-4 text-center transition-all hover:-translate-y-1 hover:border-white/30 sm:w-auto ${dim ? 'opacity-30' : ''}`}
              style={{ background: `linear-gradient(180deg, ${c.c1}55, #06103a 75%)` }}>
              <TrophyIcon className="size-8 text-gold drop-shadow-[0_0_10px_#f8c548]" />
              <div className="digits text-[1.7rem] text-white">{s.season}</div>
              <TeamChip team={c} size="sm" />
            </motion.button>
          )
        })}
      </div>
    </Section>
  )
}

/* ---------- One season: champion + caps ---------- */
function SeasonStory({ idx, agg, filters, team, photos }) {
  const T = idx.teams; const s = idx.summary.find((x) => x.season === filters.season)
  const arr = [...agg.entries()]
  const topBat = arr.sort((a, b) => b[1].runs - a[1].runs || (b[1].sr || 0) - (a[1].sr || 0))[0]
  const topBowl = [...agg.entries()].sort((a, b) => b[1].wk - a[1].wk || (a[1].eco ?? 99) - (b[1].eco ?? 99))[0]
  const champ = T[s.champion], ru = T[s.runner_up]
  const cap = (entry, kind) => {
    if (!entry) return null
    const p = idx.players[entry[0]], a = entry[1], c = kind === 'bat' ? '#ff8a1f' : '#a855f7'
    const label = team ? (kind === 'bat' ? `Top run-scorer · ${team.code}` : `Top wicket-taker · ${team.code}`) : kind === 'bat' ? 'Orange Cap' : 'Purple Cap'
    return (
      <TiltCard glow={c} className="h-full rounded-3xl">
        <button onClick={() => navigate('player', p.s)} className="panel flex h-full w-full items-center gap-4 rounded-3xl p-5 text-left sm:p-6" style={{ background: `radial-gradient(24rem 14rem at 0% 0%, ${c}30, transparent 70%), linear-gradient(180deg, #0b1b55, #06103a)` }}>
          <PlayerPhoto p={p} team={T[a.lastTeam]} photos={photos} className="size-24 sm:size-28" rounded="rounded-2xl" />
          <div className="min-w-0">
            <div className="label" style={{ color: c }}>{label}</div>
            <div className="mt-1 font-display text-[1.6rem] font-bold uppercase leading-none text-white">{p.n}</div>
            <div className="digits mt-2 text-[2.6rem]" style={{ color: c }}>{kind === 'bat' ? num(a.runs) : a.wk}<span className="ml-1.5 font-sans text-sm font-medium text-slate-300">{kind === 'bat' ? 'runs' : 'wickets'}</span></div>
            <div className="text-xs text-slate-400">{kind === 'bat' ? `SR ${dec(a.sr)} · Avg ${dec(a.avg)}` : `Econ ${dec(a.eco)} · Best ${a.best}`}</div>
          </div>
        </button>
      </TiltCard>
    )
  }
  return (
    <Section kicker={`IPL ${s.season}`} title="Season story" insight={`${champ.name} ne final mein ${ru.name} ko ${s.final_margin} se hara ke title jeeta (${s.final_venue}).`}>
      <div className="grid gap-4 lg:grid-cols-3">
        <TiltCard glow={champ.c1} className="h-full rounded-3xl">
          <div className="relative h-full overflow-hidden rounded-3xl border border-white/10 p-6" style={{ background: `radial-gradient(30rem 18rem at 100% 0%, ${champ.c1}80, transparent 65%), linear-gradient(180deg, #0b1b55, #06103a)` }}>
            <div className="label flex items-center gap-2 text-gold"><Crown className="size-4" /> Champion</div>
            <div className="mt-3 font-display text-[2.4rem] font-extrabold uppercase leading-[0.9] text-white">{champ.name}</div>
            <div className="mt-3 flex items-center gap-2 text-sm text-slate-300"><TeamChip team={champ} /> beat <TeamChip team={ru} /></div>
            <TrophyIcon className="absolute -bottom-4 -right-4 size-36 text-gold opacity-25" strokeWidth={1.2} />
          </div>
        </TiltCard>
        {cap(topBat, 'bat')}
        {cap(topBowl, 'bowl')}
      </div>
    </Section>
  )
}

/* ---------- Insights in plain language ---------- */
function Insights({ k, team, phase, filters }) {
  const chasePct = k.chaseGames ? (k.chaseWins / k.chaseGames) * 100 : null
  const defendPct = k.defendGames ? (k.defendWins / k.defendGames) * 100 : null
  let pp = null, death = null
  if (phase) {
    const acc = { Powerplay: [0, 0], Middle: [0, 0], Death: [0, 0] }
    if (team) phase.team.forEach(([s, t, ph, r, bl]) => { if (t === filters.team && (filters.season === 'all' || s === filters.season)) { const n = ['Powerplay', 'Middle', 'Death'][ph]; acc[n][0] += r; acc[n][1] += bl } })
    else Object.entries(phase.season).forEach(([s, v]) => { if (filters.season === 'all' || +s === filters.season) for (const n in v) { acc[n][0] += v[n][0]; acc[n][1] += v[n][1] } })
    pp = acc.Powerplay[1] ? acc.Powerplay[0] / (acc.Powerplay[1] / 6) : null; death = acc.Death[1] ? acc.Death[0] / (acc.Death[1] / 6) : null
  }
  const cards = team ? [
    { icon: Target, c: '#2fbf71', big: chasePct === null ? '–' : `${dec(chasePct, 0)}%`, title: 'Chase karte waqt jeet', text: `${team.code} ne target chase karte hue ${k.chaseWins}/${k.chaseGames} matches jeete. Pehle batting karke ${k.defendWins}/${k.defendGames} (${dec(defendPct, 0)}%).` },
    { icon: Flame, c: ORANGE, big: dec(death), title: 'Death overs run rate', text: `${team.code} overs 16–20 mein ${dec(death)} runs/over banati hai, jabki powerplay mein ${dec(pp)}.` },
    { icon: Activity, c: '#5b8cff', big: k.tossDecided ? `${dec((k.tossWinWon / k.tossDecided) * 100, 0)}%` : '–', title: 'Toss jeet ke match jeeta', text: `Jab ${team.code} ne toss jeeta (${k.tossDecided} baar), tab ${k.tossWinWon} matches jeete. ${k.tossCount ? `${dec((k.fieldFirst / k.tossCount) * 100, 0)}% baar pehle fielding chuni.` : ''}` },
  ] : [
    { icon: Target, c: '#2fbf71', big: chasePct === null ? '–' : `${dec(chasePct, 0)}%`, title: 'Chasing teams ki jeet', text: `${k.decided} decided matches mein se ${k.chaseWins} chasing team ne jeete. Shayad isiliye zyada captains toss jeet ke pehle fielding chunte hain (${k.tossCount ? dec((k.fieldFirst / k.tossCount) * 100, 0) : '–'}%).` },
    { icon: Flame, c: ORANGE, big: dec(death), title: 'Death overs run rate', text: `Overs 16–20 mein ${dec(death)} runs/over aate hain, jabki powerplay mein ${dec(pp)}. Match aksar aakhri 5 overs mein palat-ta hai.` },
    { icon: Activity, c: '#5b8cff', big: k.firstInnsN ? dec(k.firstInnsSum / k.firstInnsN, 0) : '–', title: 'Average 1st-innings score', text: `Pehli innings ka average score (D/L aur no-result matches ko chhod ke). Toss jeetne wali team ne ${k.tossDecided ? dec((k.tossWinWon / k.tossDecided) * 100, 0) : '–'}% matches jeete, yaani toss ka asar bahut kam hai.` },
  ]
  return (
    <Section kicker="Key insights" title="What the data says" insight="Teen baatein jo sabse zyada matter karti hain, aapke filter ke hisaab se.">
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((c, i) => (
          <motion.div key={c.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="panel relative overflow-hidden p-6">
            <div className="absolute -right-10 -top-10 size-36 rounded-full opacity-20 blur-2xl" style={{ background: c.c }} />
            <c.icon className="size-6" style={{ color: c.c }} />
            <div className="digits mt-3 text-[3.4rem] text-white">{c.big}</div>
            <div className="mt-1 font-display text-xl font-bold uppercase text-white">{c.title}</div>
            <p className="mt-2 text-[0.92rem] leading-relaxed text-slate-300">{c.text}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

/* ---------- Leaders ---------- */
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
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-white group-hover:text-orange-ipl">{p.n}</span>
                    <GrowBar pct={(v / max) * 100} color={color} className="mt-1.5 h-1.5" />
                  </span>
                  <span className="digits text-[1.8rem] text-white">{num(v)}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <button onClick={() => navigate('players', null, { season: filters.season, team: team?.code.toLowerCase(), sort: kind === 'bat' ? 'runs' : 'wk' })} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-orange-ipl hover:text-[#ffa45c]">View all players <ArrowRight className="size-4" /></button>
      </div>
    )
  }
  return (
    <Section kicker="Leaderboard" title="Top performers" insight={`${filters.season === 'all' ? '2008–2022' : `IPL ${filters.season}`}${team ? ` · sirf ${team.name} ke liye` : ''}. Naam pe tap karke player ki poori profile kholo.`}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Board title="Most runs" icon={BatIcon} items={bat} kind="bat" color="#ff8a1f" />
        <Board title="Most wickets" icon={BallIcon} items={bowl} kind="bowl" color="#a855f7" />
      </div>
    </Section>
  )
}

/* ---------- One clear trend chart ---------- */
function Trend({ idx, M, filters, team, rem, scr }) {
  const [metric, setMetric] = useState('runs')
  const seasons = idx.seasons
  const per = seasons.map((s) => {
    const k = matchKpis(filterMatches(M, { season: s, team: filters.team }), { team: filters.team })
    return { s, k }
  })
  const val = (k) => (team ? (metric === 'runs' ? k.wins : metric === 'sixes' ? k.sixes : k.runs / (k.matches || 1)) : metric === 'runs' ? k.runs / (k.matches || 1) : metric === 'sixes' ? k.sixes / (k.matches || 1) : k.matches)
  const labels = team ? { runs: 'Wins', sixes: 'Sixes hit', rpm: 'Runs per match' } : { runs: 'Runs per match', sixes: 'Sixes per match', rpm: 'Matches' }
  const opt = {
    ...base(rem),
    tooltip: { ...base(rem).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (v) => (Number.isInteger(v) ? v : v.toFixed(1)) },
    grid: { left: 8, right: 8, top: 28, bottom: 8, containLabel: true },
    xAxis: { type: 'category', data: seasons, ...ax(rem), axisLabel: { ...ax(rem).axisLabel, interval: scr.phone ? 1 : 0 } },
    yAxis: { type: 'value', ...ax(rem), min: 0 },
    series: [{ name: labels[metric], type: 'bar', barWidth: '58%', data: per.map(({ s, k }) => ({ value: +val(k).toFixed(2), itemStyle: { borderRadius: [8, 8, 0, 0], color: s === filters.season ? vgrad('#fff1c9', GOLD) : vgrad(team ? team.c1 : ORANGE, (team ? team.c1 : ORANGE) + '22') } })),
      label: { show: !scr.phone, position: 'top', color: '#cfd8f3', fontSize: rem * 0.68, formatter: (p) => (Number.isInteger(p.value) ? p.value : p.value.toFixed(metric === 'sixes' ? 1 : 0)) } }],
  }
  const opts = team ? [{ value: 'runs', label: 'Wins' }, { value: 'sixes', label: 'Sixes' }, { value: 'rpm', label: 'Runs/match' }] : [{ value: 'runs', label: 'Runs/match' }, { value: 'sixes', label: 'Sixes/match' }, { value: 'rpm', label: 'Matches' }]
  return (
    <Section kicker="Season by season" title={team ? `${team.code} through the years` : 'How the game evolved'} insight={team ? 'Har season mein team ka performance.' : '2018 sabse high-scoring season tha: har match mein ~332 runs aur 14.5 sixes. 2022 dusre number pe raha (14.4 sixes per match).'} right={<Segmented options={opts} value={metric} onChange={setMetric} size="sm" />}>
      <div className="panel p-4 sm:p-6"><Chart option={opt} className="h-72 sm:h-80 3xl:h-[30rem]" label={labels[metric]} /></div>
    </Section>
  )
}
