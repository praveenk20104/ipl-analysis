import { ShieldCheck, Wrench, BookOpen, Image as ImageIcon } from 'lucide-react'
import { Section } from '../components/ui'

const CHECKS = ['Saare 15 champions', 'Har season ki Orange Cap (player + runs)', 'Har season ki Purple Cap (player + wickets)', 'Top 8 career run-scorers', 'Top career wicket-takers', 'Highest & lowest team totals', 'Highest individual score (175*) & best bowling (6/12)', 'Rohit Sharma 5,879 runs · Rahul Sharma 40 wickets', 'Team matches & titles']
const FIXES = [
  ['Rohit Sharma vs Rahul Sharma', 'Source file mein dono "R Sharma" the. Scorecards ki madad se alag kiya.'],
  ['Do "Harmeet Singh"', 'Harmeet Singh Bansal aur Harmeet Singh Baddhan ko alag kiya.'],
  ['Team names', 'Delhi Daredevils → Delhi Capitals, Kings XI Punjab → Punjab Kings. Har franchise ab ek naam se hai.'],
  ['Season labels', '"2007/08", "2009/10", "2020/21" ko 2008, 2010, 2020 kiya.'],
  ['Venues', 'Ek hi stadium ke duplicate naam merge kiye. Kochi ka galat venue label theek kiya. UAE matches ki missing cities bhari.'],
  ['Super overs', 'Career aur season stats mein super over shamil nahi hai (official IPL convention).'],
  ['Running 4s/6s', 'Jo 4 ya 6 run daud ke liye gaye, unhe boundary mein count nahi kiya.'],
]
const DEF = [['Batting average', 'Runs ÷ dismissals (retired hurt = not out)'], ['Strike rate', 'Runs ÷ balls faced × 100 (wides balls faced mein nahi gine jaate)'], ['Economy', 'Bowler ke runs ÷ overs (byes/leg-byes bowler pe nahi lagte)'], ['Bowler wickets', 'Run out bowler ke wickets mein count nahi hota'], ['Phases', 'Powerplay 1–6 · Middle 7–15 · Death 16–20 overs'], ['Win rate', 'Jeet ÷ result wale matches (no-result chhod ke). Super Over jeet, jeet mein gini gayi hai.']]

export default function DataPage() {
  return (
    <div className="grid gap-12 pt-6 sm:pt-10">
      <Section kicker="Trust" title="100% verified data" insight="Dashboard ka har number source ball-by-ball data se calculate hota hai, aur official IPL records se automatically cross-check hota hai.">
        <div className="panel grid gap-6 p-6 sm:p-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center">
          <div className="text-center"><ShieldCheck className="mx-auto size-14 text-turf" /><div className="digits mt-2 text-[4rem] text-white">74/74</div><div className="label text-turf">checks passed</div></div>
          <ul className="grid gap-2 sm:grid-cols-2">{CHECKS.map((c) => <li key={c} className="flex items-start gap-2 text-slate-200"><span className="mt-1 text-turf">✓</span>{c}</li>)}</ul>
        </div>
      </Section>
      <div className="grid gap-6 lg:grid-cols-2">
        <Section kicker="Cleaning" title="What we fixed">
          <ol className="panel grid gap-4 p-6">{FIXES.map(([h, d], i) => <li key={h} className="flex gap-3"><span className="digits grid size-8 shrink-0 place-items-center rounded-full bg-orange-ipl/15 text-lg text-orange-ipl">{i + 1}</span><div><div className="font-semibold text-white">{h}</div><div className="text-sm text-slate-400">{d}</div></div></li>)}</ol>
        </Section>
        <div className="grid gap-6">
          <Section kicker="Glossary" title="Definitions">
            <dl className="panel grid gap-3 p-6">{DEF.map(([k, v]) => <div key={k}><dt className="font-semibold text-white">{k}</dt><dd className="text-sm text-slate-400">{v}</dd></div>)}</dl>
          </Section>
          <Section kicker="Photos" title="Player photos">
            <div className="panel p-6 text-sm text-slate-300">
              <p className="flex items-start gap-2"><ImageIcon className="mt-0.5 size-4 shrink-0 text-orange-ipl" />Jis player ki photo add nahi hui, uske liye uski team ki kit mein ek illustrated portrait dikhta hai. Asli photos add karne ka tareeka README mein hai (photos folder ya photo-URL CSV). Sirf licensed photos use karein.</p>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}
