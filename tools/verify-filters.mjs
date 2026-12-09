// Run: npm run verify  – checks the filter engine against official IPL records
import { readFileSync } from 'node:fs'
import { buildIndex, aggregatePlayers, filterMatches, matchKpis, venueStats, playerDetail } from '../src/lib/agg.js'
const J = (n) => JSON.parse(readFileSync(`public/data/${n}.json`))
const idx = buildIndex(J('meta')), rows = J('stats'), M = J('matches')
let fails = 0
const ok = (name, got, exp) => { if (got !== exp) fails++; console.log(got === exp ? "PASS" : "FAIL", name, got, exp === got ? "" : `(expected ${exp})`) }
const k = matchKpis(filterMatches(M, {}), {})
ok('all runs', k.runs, 295811); ok('all wickets', k.wkts, 11111); ok('all sixes', k.sixes, 10645); ok('all fours', k.fours, 25462); ok('matches', k.matches, 950)
const csk = idx.teamByCode.csk
const kc = matchKpis(filterMatches(M, { team: csk }), { team: csk }); ok('CSK wins', kc.wins, 121); ok('CSK matches', kc.matches, 208)
const p = aggregatePlayers(rows, idx, {}); const vk = idx.bySlug['v-kohli']
ok('Kohli runs', p.get(vk.i).runs, 6624); ok('Kohli HS', p.get(vk.i).hsStr, '113'); ok('Kohli 100s', p.get(vk.i).h100, 5)
ok('Gayle HS', p.get(idx.bySlug['ch-gayle'].i).hsStr, '175*'); ok('Rohit runs', p.get(idx.bySlug['rg-sharma'].i).runs, 5879)
ok('Bravo wkts', p.get(idx.bySlug['dj-bravo'].i).wk, 183); ok('Malinga best', p.get(idx.bySlug['sl-malinga'].i).best, '5/13')
ok('Joseph best', p.get(idx.bySlug['as-joseph'].i).best, '6/12')
const p16 = aggregatePlayers(rows, idx, { season: 2016 }); ok('Kohli 2016', p16.get(vk.i).runs, 973)
const rcb = idx.teamByCode.rcb; const pr = aggregatePlayers(rows, idx, { team: rcb }); ok('Kohli for RCB', pr.get(vk.i).runs, 6624)
const ab = aggregatePlayers(rows, idx, { team: idx.teamByCode.dc }); ok('ABD for DC', ab.get(idx.bySlug['ab-de-villiers'].i).runs, 671)
const v = venueStats(filterMatches(M, {}), idx.venues); ok('Wankhede matches', v[0].matches, 104); ok('Wankhede avg1', v[0].avgFirst.toFixed(1), '167.2'); ok('Wankhede bat1%', v[0].batFirstPct.toFixed(1), '46.2')
const d = playerDetail(rows, idx, vk.i, { season: 2016 }); ok('detail 2016', d.agg.runs, 973); ok('detail seasons', d.seasons.length, 15)
let top = [...p16.entries()].sort((a, b) => b[1].wk - a[1].wk)[0]; ok('2016 purple', idx.players[top[0]].short + ' ' + top[1].wk, 'B Kumar 23')
console.log(fails ? `\n${fails} FAILED` : "\nAll filter checks passed"); process.exit(fails ? 1 : 0)
