/* Exact, filter-aware aggregation. Every number shown in the dashboard is computed here from
   the verified per-player x season x team rows (stats.json) and per-match rows (matches.json). */

export function buildIndex(meta) {
  const players = meta.players.map(([s, short, full, r, t, ts, fs, ls, potm], i) => ({ i, s, short, n: full, r, t, ts, fs, ls, potm }))
  const bySlug = Object.fromEntries(players.map((p) => [p.s, p]))
  const col = Object.fromEntries(meta.cols.map((c, i) => [c, i + 3]))
  const teamByCode = Object.fromEntries(meta.teams.map((t, i) => [t.code.toLowerCase(), i]))
  return { ...meta, players, bySlug, col, teamByCode }
}

const SUM = ['inn', 'runs', 'balls', 'outs', 'f4', 's6', 'dots', 'f50', 'h100', 'duck', 'binn', 'bb', 'br', 'wk', 'bdots', 'mdn', 'w4', 'w5', 'ct', 'st']

export function finalize(a) {
  a.avg = a.outs ? a.runs / a.outs : null
  a.sr = a.balls ? (a.runs / a.balls) * 100 : null
  a.eco = a.bb ? a.br / (a.bb / 6) : null
  a.bavg = a.wk ? a.br / a.wk : null
  a.bsr = a.wk ? a.bb / a.wk : null
  a.hsStr = a.inn ? `${a.hs}${a.hsno ? '*' : ''}` : '–'
  a.best = a.binn ? `${a.bw}/${a.bwr}` : '–'
  a.dotPct = a.balls ? (a.dots / a.balls) * 100 : null
  a.bdotPct = a.bb ? (a.bdots / a.bb) * 100 : null
  return a
}
const empty = () => ({ ...Object.fromEntries(SUM.map((k) => [k, 0])), hs: -1, hsno: 0, bw: -1, bwr: 0, teams: new Set(), lastSeason: 0, lastTeam: -1, seasons: new Set() })

function add(a, row, col, team) {
  for (const k of SUM) a[k] += row[col[k]]
  const hs = row[col.hs], hsno = row[col.hsno]
  if (row[col.inn] > 0 && (hs > a.hs || (hs === a.hs && hsno && !a.hsno))) { a.hs = hs; a.hsno = hsno }
  const bw = row[col.bw], bwr = row[col.bwr]
  if (row[col.binn] > 0 && (bw > a.bw || (bw === a.bw && bwr < a.bwr))) { a.bw = bw; a.bwr = bwr }
  a.teams.add(team); a.seasons.add(row[1])
  if (row[1] >= a.lastSeason) { a.lastSeason = row[1]; a.lastTeam = team }
}

/** filters: { seasons: null (all) | number[] , team: 'all' | teamIndex } */
export function matchFilter(f) {
  const S = Array.isArray(f.seasons) && f.seasons.length ? new Set(f.seasons) : null
  const t = f.team === 'all' || f.team === undefined || f.team === null ? null : +f.team
  return { S, t }
}
const inS = (S, y) => S === null || S.has(y)

/** Human label for a season selection */
export function seasonLabel(seasons, { short = false } = {}) {
  if (!seasons || !seasons.length) return short ? 'All seasons' : 'All seasons (2008–2022)'
  const a = [...seasons].sort((x, y) => x - y)
  if (a.length === 1) return `IPL ${a[0]}`
  const contiguous = a.every((y, i) => i === 0 || y === a[i - 1] + 1)
  if (contiguous) return `${a[0]}–${a[a.length - 1]}`
  return short ? `${a.length} seasons` : a.length <= 4 ? a.join(', ') : `${a.length} seasons (${a[0]}–${a[a.length - 1]})`
}

/** Map<playerIndex, aggregate> for the current season/team filter */
export function aggregatePlayers(rows, idx, f) {
  const { S, t } = matchFilter(f); const out = new Map()
  for (const r of rows) {
    if (!inS(S, r[1])) continue
    if (t !== null && r[2] !== t) continue
    let a = out.get(r[0]); if (!a) { a = empty(); out.set(r[0], a) }
    add(a, r, idx.col, r[2])
  }
  out.forEach(finalize)
  return out
}

/** One player's aggregate, plus per-season breakdown (respecting team filter) */
export function playerDetail(rows, idx, pi, f) {
  const { S, t } = matchFilter(f)
  const all = empty(), bySeason = new Map()
  for (const r of rows) {
    if (r[0] !== pi) continue
    if (t !== null && r[2] !== t) continue
    let a = bySeason.get(r[1]); if (!a) { a = empty(); bySeason.set(r[1], a) }
    add(a, r, idx.col, r[2])
    if (inS(S, r[1])) add(all, r, idx.col, r[2])
  }
  bySeason.forEach(finalize)
  return { agg: finalize(all), seasons: [...bySeason.entries()].sort((a, b) => a[0] - b[0]) }
}

/* ------------------ matches ------------------
 m = [id, season, date, matchNo, t1, t2, tossWinner, tossDecision, winner, wonBy, margin, dl, result, potm, venue, inns1, inns2]
 inns = [team, runs, wkts, balls, fours, sixes] */
export const MI = { id: 0, season: 1, date: 2, no: 3, t1: 4, t2: 5, toss: 6, dec: 7, win: 8, by: 9, margin: 10, dl: 11, res: 12, potm: 13, venue: 14, i1: 15, i2: 16 }

export function filterMatches(M, f) {
  const { S, t } = matchFilter(f)
  return M.filter((m) => inS(S, m[1]) && (t === null || m[4] === t || m[5] === t))
}

export function matchKpis(M, f) {
  const { t } = matchFilter(f)
  const k = { matches: M.length, runs: 0, wkts: 0, sixes: 0, fours: 0, wins: 0, losses: 0, nr: 0, decided: 0, chaseWins: 0, chaseGames: 0, defendWins: 0, defendGames: 0,
    tossWinWon: 0, tossDecided: 0, fieldFirst: 0, tossCount: 0, firstInnsSum: 0, firstInnsN: 0, so: 0, biggestRuns: null, biggestWkts: null }
  for (const m of M) {
    const i1 = m[15], i2 = m[16]
    for (const inn of [i1, i2]) {
      if (!inn) continue
      if (t === null) { k.runs += inn[1]; k.wkts += inn[2]; k.sixes += inn[5]; k.fours += inn[4] }
      else if (inn[0] === t) { k.runs += inn[1]; k.sixes += inn[5]; k.fours += inn[4] }
      else k.wkts += inn[2]
    }
    if (m[12] === 'Tie (Super Over)') k.so++
    if (m[12] === 'No Result') { k.nr++; continue }
    k.decided++
    if (t !== null) { if (m[8] === t) k.wins++; else k.losses++ }
    // batting first vs chasing
    const first = i1?.[0], winnerFirst = m[8] === first
    if (t === null) { if (winnerFirst) k.defendWins++; else k.chaseWins++; k.defendGames++; k.chaseGames++ }
    else if (first === t) { k.defendGames++; if (m[8] === t) k.defendWins++ }
    else { k.chaseGames++; if (m[8] === t) k.chaseWins++ }
    // toss
    if (t === null || m[6] === t) { k.tossDecided++; if (m[6] === m[8]) k.tossWinWon++ }
    if (t === null || m[6] === t) { k.tossCount++; if (m[7] === 'Field') k.fieldFirst++ }
    if (!m[11] && i1) { k.firstInnsSum += i1[1]; k.firstInnsN++ }
    if (t === null || m[8] === t) {
      if (m[9] === 'Runs' && (!k.biggestRuns || m[10] > k.biggestRuns[10])) k.biggestRuns = m
      if (m[9] === 'Wickets' && (!k.biggestWkts || m[10] > k.biggestWkts[10])) k.biggestWkts = m
    }
  }
  return k
}

export function venueStats(M, venues) {
  const v = venues.map(([name, city, country], i) => ({ i, name, city, country, matches: 0, fi: 0, fiN: 0, batFirstWins: 0, chaseWins: 0, hi: null, sixes: 0 }))
  for (const m of M) {
    const x = v[m[14]]; x.matches++
    for (const inn of [m[15], m[16]]) if (inn) { x.sixes += inn[5]; if (!x.hi || inn[1] > x.hi[1]) x.hi = inn }
    if (m[12] === 'No Result') continue
    if (!m[11] && m[15]) { x.fi += m[15][1]; x.fiN++ }
    if (m[15]) { if (m[8] === m[15][0]) x.batFirstWins++; else x.chaseWins++ }
  }
  return v.filter((x) => x.matches > 0).map((x) => ({ ...x, avgFirst: x.fiN ? x.fi / x.fiN : null, batFirstPct: x.batFirstWins + x.chaseWins ? (x.batFirstWins / (x.batFirstWins + x.chaseWins)) * 100 : null })).sort((a, b) => b.matches - a.matches)
}
