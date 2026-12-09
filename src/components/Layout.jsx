import { LayoutDashboard, UserRound, Shield, MapPin, Info, Trophy } from 'lucide-react'
import { motion } from 'motion/react'
import { go } from '../lib/hooks'

export const NAV = [
  { id: 'overview', label: 'Overview', short: 'Home', icon: LayoutDashboard },
  { id: 'players', label: 'Player 360°', short: 'Players', icon: UserRound },
  { id: 'teams', label: 'Teams', short: 'Teams', icon: Shield },
  { id: 'venues', label: 'Venues', short: 'Venues', icon: MapPin },
  { id: 'about', label: 'Data & Accuracy', short: 'Data', icon: Info },
]

function Logo() {
  return (
    <a href="#/overview" className="flex items-center gap-3">
      <span className="relative grid size-10 place-items-center rounded-xl bg-gradient-to-br from-gold-300 via-gold-500 to-gold-600 shadow-[0_8px_30px_-6px_#f5b700] 3xl:size-12">
        <Trophy className="size-5 text-ink-950 3xl:size-6" />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg font-bold tracking-wide text-white 3xl:text-xl">IPL <span className="gold-text">360°</span></span>
        <span className="block text-[0.65rem] uppercase tracking-[0.2em] text-slate-400">3D Analytics · 2008–22</span>
      </span>
    </a>
  )
}

export default function Layout({ page, children }) {
  return (
    <div className="bg-stadium min-h-dvh">
      {/* Sidebar: laptop / desktop / TV */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/[0.06] bg-ink-950/60 p-5 backdrop-blur-xl lg:flex 3xl:w-80 3xl:p-7">
        <Logo />
        <nav className="mt-10 flex flex-col gap-1.5" aria-label="Main">
          {NAV.map((n) => {
            const active = page === n.id
            return (
              <button key={n.id} onClick={() => go(n.id)} aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors 3xl:min-h-14 3xl:text-base ${active ? 'text-white' : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'}`}>
                {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl border border-gold-500/30 bg-gradient-to-r from-gold-500/20 to-transparent" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} />}
                <n.icon className={`relative size-5 ${active ? 'text-gold-400' : ''}`} /><span className="relative">{n.label}</span>
              </button>
            )
          })}
        </nav>
        <div className="mt-auto rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3 text-xs text-emerald-200/90">
          <div className="font-semibold text-emerald-300">✓ 74/74 accuracy checks passed</div>
          <div className="mt-1 text-emerald-100/60">Verified vs official IPL records</div>
        </div>
      </aside>

      {/* Top bar: phone / tablet */}
      <header className="pt-safe sticky top-0 z-30 border-b border-white/[0.06] bg-ink-950/75 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo />
      </header>

      <main className="px-3 pb-28 pt-4 xs:px-4 sm:px-6 lg:ml-64 lg:px-8 lg:pb-12 lg:pt-8 3xl:ml-80 3xl:px-12">
        <div className="mx-auto w-full max-w-[1600px] 3xl:max-w-[2400px]">{children}</div>
      </main>

      {/* Bottom nav: phone / tablet */}
      <nav aria-label="Main" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-ink-950/85 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {NAV.map((n) => {
            const active = page === n.id
            return (
              <button key={n.id} onClick={() => go(n.id)} aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.68rem] font-medium ${active ? 'text-gold-400' : 'text-slate-400'}`}>
                {active && <motion.span layoutId="bnav" className="absolute top-0 h-0.5 w-10 rounded-full bg-gold-400 shadow-[0_0_12px_#f5b700]" />}
                <n.icon className="size-5" />{n.short}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
