import { ShieldCheck, Wrench, BookOpen, Image as ImageIcon, Database } from 'lucide-react'
import { Card, Title } from '../components/ui'

const FIXES = [
  ['Rohit Sharma aur Rahul Sharma ka naam mix tha', 'Source ball-by-ball file mein dono "R Sharma" the. Team, season aur scorecard ke hisaab se alag kiya gaya. Ab Rohit (RG Sharma): 5,879 runs, 15 wickets. Rahul Sharma: 40 wickets. Dono official records se match karte hain.'],
  ['Do alag "Harmeet Singh"', 'Harmeet Singh Bansal (DC 2009–11, PBKS 2012–13) aur Harmeet Singh Baddhan (RR 2013) ko alag kiya gaya.'],
  ['Team names ek jaise kiye', 'Delhi Daredevils → Delhi Capitals, Kings XI Punjab → Punjab Kings, Rising Pune Supergiants → Rising Pune Supergiant. Har franchise ab ek hi naam se hai.'],
  ['Season labels', '"2007/08", "2009/10", "2020/21" ko asli IPL years 2008, 2010, 2020 mein badla gaya.'],
  ['Venue names ek kiye', 'Ek hi stadium ke multiple spellings merge kiye (jaise "Wankhede Stadium, Mumbai, Mumbai"). Renamed grounds bhi merge kiye: Sardar Patel → Narendra Modi Stadium, Subrata Roy Sahara → MCA Pune, Sheikh Zayed → Zayed Cricket Stadium. Kochi ka galat venue label bhi theek kiya.'],
  ['Missing cities', 'UAE 2014/2020 ke 51 matches mein city "NA" thi, venue se bhar di gayi.'],
  ['Super overs', 'Super-over deliveries ko career aur season stats se bahar rakha gaya hai (official IPL convention).'],
  ['Non-boundary 4s/6s', '21 deliveries jahan 4 ya 6 run daud ke liye gaye the, unhe chauke/chhakke mein count nahi kiya.'],
]
const DEF = [
  ['Batting average', 'Runs ÷ dismissals. "Retired hurt" dismissal nahi maana jata.'],
  ['Strike rate (batting)', 'Runs ÷ balls faced × 100. Wides balls faced mein count nahi hote, no-balls hote hain.'],
  ['Economy', 'Bowler ke runs ÷ overs. Byes, leg-byes aur penalty runs bowler pe nahi lagte. Wides aur no-balls lagte hain.'],
  ['Bowler wickets', 'Caught, bowled, LBW, stumped, caught & bowled, hit wicket. Run outs bowler ko credit nahi hote.'],
  ['Innings batted', 'Har us innings mein jahan player crease pe aaya (striker ya non-striker).'],
  ['Maiden', 'Bowler ka over jisme 6 legal balls hon aur bowler ke 0 runs.'],
  ['Phases', 'Powerplay = overs 1–6, Middle = 7–15, Death = 16–20.'],
  ['Percentile radar', 'Qualified players (300+ balls) ke against rank. 100 = best. Economy, average aur dot-ball jaise stats mein kam value better hai, aur radar pe wahi better dikhti hai.'],
]

export default function About() {
  return (
    <div className="grid gap-4 sm:gap-5 3xl:gap-7">
      <Card glow="#3ddc97">
        <Title icon={ShieldCheck}>Accuracy: 74/74 checks passed</Title>
        <p className="text-sm text-slate-300 sm:text-base">Saare 15 champions, har season ki Orange aur Purple Cap (runs/wickets ke saath), top career run-scorers aur wicket-takers, highest/lowest team totals, best bowling figures aur individual records ko official IPL / ESPNcricinfo records se automatically cross-check kiya gaya hai. Poori list <code className="rounded bg-white/10 px-1">verification_report.csv</code> mein hai.</p>
      </Card>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2 3xl:gap-7">
        <Card><Title icon={Wrench} hint="Source data mein ye galtiyan mili aur theek ki gayi">Data Cleaning Log</Title>
          <ol className="grid gap-3">{FIXES.map(([h, d], i) => <li key={h} className="flex gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-gold-500/15 font-display text-sm font-bold text-gold-300">{i + 1}</span><div><div className="font-medium text-white">{h}</div><div className="text-sm text-slate-400">{d}</div></div></li>)}</ol>
        </Card>
        <div className="grid gap-4 sm:gap-5 3xl:gap-7">
          <Card><Title icon={BookOpen}>Metric Definitions</Title>
            <dl className="grid gap-2.5">{DEF.map(([k, v]) => <div key={k}><dt className="text-sm font-medium text-white">{k}</dt><dd className="text-sm text-slate-400">{v}</dd></div>)}</dl>
          </Card>
          <Card><Title icon={Database}>Scope & Limits</Title>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-400">
              <li>Data: IPL 2008–2022, 950 matches, 2,25,954 deliveries. Bina toss ke abandon hue matches source mein nahi hain.</li>
              <li>Net run rate source data se exact derive nahi hota (overs-reduced matches), isliye points table mein NRR nahi dikhaya. Barabar points wali teams ko "=" rank milta hai.</li>
              <li>Source mein playing XI nahi hai, isliye "matches played" ki jagah innings batted/bowled dikhaye gaye hain. Ye exact hain.</li>
            </ul>
          </Card>
          <Card><Title icon={ImageIcon}>Player Photos kaise add karein</Title>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-400">
              <li>Photo ka naam player ke <b className="text-slate-200">slug</b> pe rakhein (<code>players.csv</code> mein milega), jaise <code>v-kohli.webp</code>, <code>rg-sharma.webp</code>.</li>
              <li>Square, 400×400, WebP format, ~30KB. File <code>public/players/</code> folder mein daalein.</li>
              <li><code>npm run build</code> ya deploy karein. Manifest apne aap ban jayega aur photo har jagah dikhne lagegi. Jinki photo nahi hai, unke liye team-colour monogram dikhega.</li>
              <li>Sirf licensed ya free-licence (jaise Wikimedia Commons) photos use karein.</li>
            </ol>
          </Card>
        </div>
      </div>
    </div>
  )
}
