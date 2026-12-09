import { useMemo, useState } from 'react'
import { MapPin, Scale, Flame, Building2 } from 'lucide-react'
import { useData } from '../lib/data'
import { useRemPx, useScreen } from '../lib/hooks'
import { baseOption, axis, gradBarH, GOLD, CYAN } from '../lib/theme'
import { num, dec } from '../lib/format'
import { Card, Title, Chip, Kpi, TeamBadge, Skeleton, ErrorBox } from '../components/ui'
import Chart from '../components/Chart'

export default function Venues() {
  const { data, error } = useData('venues', 'overview')
  const [country, setCountry] = useState('All')
  const [sel, setSel] = useState(null)
  const rem = useRemPx(); const scr = useScreen()
  const list = useMemo(() => (data ? data[0].filter((v) => country === 'All' || v.country === country) : []), [data, country])
  if (error) return <ErrorBox error={error} />
  if (!data) return <div className="grid gap-4"><Skeleton className="h-24" /><Skeleton className="h-96" /></div>
  const [venues, ov] = data; const T = ov.teams
  const v = list.find((x) => x.venue === sel) || list[0]
  const top = list.filter((x) => x.matches >= (country === 'All' ? 8 : 1))
  const bubble = {
    ...baseOption(rem),
    tooltip: { ...baseOption(rem).tooltip, formatter: (x) => { const r = x.data.r; return `<b>${r.venue}</b>, ${r.city}<br/>${r.matches} matches<br/>Avg 1st-inns: <b>${dec(r.avg_first_innings, 1)}</b><br/>Bat-first win %: <b>${dec(r.bat_first_win_pct, 1)}</b>` } },
    grid: { left: 8, right: 16, top: 30, bottom: 36, containLabel: true },
    xAxis: { type: 'value', name: 'Avg 1st-innings score', nameLocation: 'middle', nameGap: 26, nameTextStyle: { color: '#8e98b5' }, scale: true, ...axis(rem) },
    yAxis: { type: 'value', name: 'Bat-first win %', nameTextStyle: { color: '#8e98b5', align: 'left' }, scale: true, ...axis(rem) },
    series: [{ type: 'scatter', data: top.map((r) => ({ value: [r.avg_first_innings, r.bat_first_win_pct], r, symbolSize: Math.max(10, Math.sqrt(r.matches) * (scr.phone ? 4 : 5.5)),
      itemStyle: { color: r.venue === v?.venue ? GOLD : r.country === 'India' ? CYAN + 'aa' : '#c084fcaa', borderColor: '#fff3', borderWidth: 1, shadowBlur: 12, shadowColor: r.venue === v?.venue ? GOLD : 'transparent' } })),
      label: { show: !scr.phone, formatter: (x) => (x.data.r.matches >= 40 ? x.data.r.city : ''), position: 'top', color: '#cbd5e1', fontSize: rem * 0.65 },
      markLine: { silent: true, symbol: 'none', lineStyle: { color: '#ffffff33', type: 'dashed' }, label: { color: '#8e98b5', formatter: '50%' }, data: [{ yAxis: 50 }] } }],
  }
  const bars = list.slice(0, scr.phone ? 10 : 15)
  const barOpt = {
    ...baseOption(rem), tooltip: { ...baseOption(rem).tooltip, trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 4, right: 30, top: 4, bottom: 4, containLabel: true },
    xAxis: { type: 'value', show: false },
    yAxis: { type: 'category', inverse: true, data: bars.map((r) => r.venue), ...axis(rem), axisLabel: { color: '#e8ecf8', fontSize: rem * 0.72, width: scr.phone ? 120 : 190, overflow: 'truncate' } },
    series: [{ type: 'bar', name: 'Matches', barWidth: '62%', data: bars.map((r) => ({ value: r.matches, itemStyle: { borderRadius: [0, 6, 6, 0], color: r.venue === v?.venue ? gradBarH('#fff1bf', GOLD) : gradBarH(CYAN, '#38e1ff22') } })), label: { show: true, position: 'right', color: '#fff', fontSize: rem * 0.72 } }],
  }
  return (
    <div className="grid gap-4 sm:gap-5 3xl:gap-7">
      <div className="flex flex-wrap items-center gap-2">
        {['All', 'India', 'UAE', 'South Africa'].map((c) => <Chip key={c} active={country === c} onClick={() => { setCountry(c); setSel(null) }}>{c === 'All' ? `All venues (${venues.length})` : c}</Chip>)}
      </div>
      {v && (
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-5 3xl:gap-7">
          <Card className="lg:col-span-2" glow={GOLD}>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gold-400"><MapPin className="size-4" />{v.city}, {v.country}</div>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl 3xl:text-5xl">{v.venue}</h1>
            <p className="mt-1 text-sm text-slate-400">{v.first_season === v.last_season ? v.first_season : `${v.first_season}–${v.last_season}`}</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Kpi label="Matches" value={v.matches} />
              <Kpi label="Avg 1st inns" value={v.avg_first_innings} decimals={1} accent={CYAN} />
              <Kpi label="Bat-first win %" value={v.bat_first_win_pct} decimals={1} suffix="%" accent="#3ddc97" sub={`${v.bat_first_wins} bat-first · ${v.chase_wins} chasing`} />
              <Kpi label="Sixes" value={v.sixes} accent="#ff9f43" />
            </div>
            <div className="mt-3 flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-sm">
              <span className="text-slate-400">Highest total</span>
              <span className="flex items-center gap-2"><TeamBadge team={v.highest_team} teams={T} size="sm" /><b className="font-display text-lg text-white">{v.highest_total}</b><span className="text-xs text-slate-400">{v.highest_season}</span></span>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-sm">
              <span className="text-slate-400">Toss jeet ke fielding</span><b className="text-white">{dec(v.toss_field_pct, 1)}%</b>
            </div>
          </Card>
          <Card className="lg:col-span-3">
            <Title icon={Scale} hint="Bubble size = matches. Click karke venue select karein. Gold = selected. Cyan = India, purple = overseas.">Batting-first vs Chasing</Title>
            <Chart option={bubble} className="h-80 sm:h-96 3xl:h-[36rem]" label="Venue bubble chart" onEvents={{ click: (e) => e.data?.r && setSel(e.data.r.venue) }} />
          </Card>
        </div>
      )}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-5 3xl:gap-7">
        <Card className="lg:col-span-2">
          <Title icon={Building2} hint="Sabse zyada matches wale venues. Bar pe click karein.">Most Used Venues</Title>
          <Chart option={barOpt} className="h-[26rem] sm:h-[30rem] 3xl:h-[44rem]" label="Matches per venue" onEvents={{ click: (e) => setSel(bars[e.dataIndex]?.venue) }} />
        </Card>
        <Card className="lg:col-span-3">
          <Title icon={Flame} hint="Saare venues ki poori list">Venue Table</Title>
          <div className="thin-scroll max-h-[30rem] overflow-auto 3xl:max-h-[44rem]">
            <table className="w-full min-w-[34rem] text-sm 3xl:text-base">
              <thead className="sticky top-0 bg-ink-900/95 backdrop-blur"><tr className="text-left text-[0.68rem] uppercase tracking-wider text-slate-400">
                <th className="py-2 font-medium">Venue</th><th className="py-2 text-right font-medium">M</th><th className="py-2 text-right font-medium">Avg 1st</th><th className="py-2 text-right font-medium">Bat-1st W%</th><th className="py-2 text-right font-medium">Sixes</th></tr></thead>
              <tbody>{list.map((r) => (
                <tr key={r.venue} onClick={() => setSel(r.venue)} className={`cursor-pointer border-t border-white/[0.06] hover:bg-white/[0.03] ${r.venue === v?.venue ? 'bg-gold-500/10' : ''}`}>
                  <td className="py-2 pr-2"><button className="text-left text-white">{r.venue}</button><span className="block text-xs text-slate-400">{r.city}</span></td>
                  <td className="py-2 text-right tabular-nums">{r.matches}</td><td className="py-2 text-right tabular-nums">{dec(r.avg_first_innings, 1)}</td>
                  <td className="py-2 text-right tabular-nums">{r.bat_first_win_pct === null ? '–' : dec(r.bat_first_win_pct, 1)}</td><td className="py-2 text-right tabular-nums">{num(r.sixes)}</td>
                </tr>))}</tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
