// Run: npm run verify  – checks the filter engine against official IPL records
import { readFileSync } from 'node:fs'
import { buildIndex, aggregatePlayers, filterMatches, matchKpis, venueStats, playerDetail, seasonLabel } from '../src/lib/agg.js'
const J = (n) => JSON.parse(readFileSync(`public/data/${n}.json`))
const idx = buildIndex(J('meta')), rows = J('stats'), M = J('matches')
let fails = 0
const ok = (name, got, exp) => { if (got !== exp) fails++; console.log(got === exp ? 'PASS' : 'FAIL', name, got, got === exp ? '' : `(expected ${exp})`) }
const P = (s) => idx.bySlug[s].i
const all = {}
const k = matchKpis(filterMatches(M, all), all)
ok('all matches', k.matches, 950); ok('all runs', k.runs, 295811); ok('all wickets', k.wkts, 11111); ok('all sixes', k.sixes, 10645); ok('all fours', k.fours, 25462)
const csk = idx.teamByCode.csk, rcb = idx.teamByCode.rcb
const kc = matchKpis(filterMatches(M, { team: csk }), { team: csk }); ok('CSK matches', kc.matches, 208); ok('CSK wins', kc.wins, 121)
const p = aggregatePlayers(rows, idx, all)
ok('Kohli runs', p.get(P('v-kohli')).runs, 6624); ok('Kohli HS', p.get(P('v-kohli')).hsStr, '113'); ok('Kohli 100s', p.get(P('v-kohli')).h100, 5)
ok('Rohit runs', p.get(P('rg-sharma')).runs, 5879); ok('Gayle HS', p.get(P('ch-gayle')).hsStr, '175*'); ok('Gayle sixes', p.get(P('ch-gayle')).s6, 357)
ok('Bravo wkts', p.get(P('dj-bravo')).wk, 183); ok('Malinga best', p.get(P('sl-malinga')).best, '5/13'); ok('Joseph best', p.get(P('as-joseph')).best, '6/12')
// single season
const s16 = { seasons: [2016] }
ok('Kohli 2016', aggregatePlayers(rows, idx, s16).get(P('v-kohli')).runs, 973)
ok('2016 matches', matchKpis(filterMatches(M, s16), s16).matches, 60)
const r16 = { seasons: [2016], team: rcb }; const kr = matchKpis(filterMatches(M, r16), r16); ok('RCB 2016 W-L', `${kr.wins}-${kr.losses}`, '9-7')
// multiple seasons (must equal sum of the single seasons)
const multi = { seasons: [2016, 2017] }
ok('Kohli 2016+2017', aggregatePlayers(rows, idx, multi).get(P('v-kohli')).runs, 973 + 308)
ok('matches 2016+2017', matchKpis(filterMatches(M, multi), multi).matches, 60 + 59)
const caps = { 2008: ['SE Marsh', 616], 2012: ['CH Gayle', 733], 2016: ['V Kohli', 973], 2022: ['JC Buttler', 863] }
for (const [y, [n, r]] of Object.entries(caps)) { const a = [...aggregatePlayers(rows, idx, { seasons: [+y] }).entries()].sort((x, z) => z[1].runs - x[1].runs)[0]; ok(`Orange Cap ${y}`, `${idx.players[a[0]].short} ${a[1].runs}`, `${n} ${r}`) }
let sum = 0; for (let y = 2008; y <= 2022; y++) sum += matchKpis(filterMatches(M, { seasons: [y] }), {}).runs
ok('sum of seasons = all-time runs', sum, 295811)
const allYears = { seasons: Array.from({ length: 15 }, (_, i) => 2008 + i) }
ok('all 15 selected = all-time Kohli', aggregatePlayers(rows, idx, allYears).get(P('v-kohli')).runs, 6624)
const v = venueStats(filterMatches(M, all), idx.venues); ok('Wankhede matches', v[0].matches, 104); ok('Wankhede avg 1st inns', v[0].avgFirst.toFixed(1), '167.2')
const d = playerDetail(rows, idx, P('v-kohli'), multi); ok('player detail multi', d.agg.runs, 1281)
ok('label contiguous', seasonLabel([2018, 2016, 2017]), '2016–2018'); ok('label single', seasonLabel([2016]), 'IPL 2016')
console.log(fails ? `\n${fails} FAILED` : '\nAll filter checks passed'); process.exit(fails ? 1 : 0)
