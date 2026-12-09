import { navigate } from '../lib/hooks'
import { RoleIcon } from './icons'
import PlayerPhoto from './PlayerPhoto'
import TiltCard from './TiltCard'
import { TeamChip } from './ui'

/** Trading-card style player tile */
export default function PlayerCard({ p, team, photos, stats, rank }) {
  return (
    <TiltCard glow={team?.c1} className="h-full rounded-2xl">
      <button onClick={() => navigate('player', p.s)} className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-night-900 text-left shadow-[0_20px_40px_-24px_#000] transition-colors hover:border-white/25">
        <div className="relative aspect-[5/4] overflow-hidden" style={{ background: `linear-gradient(160deg, ${team?.c1 || '#1f3fa8'}, #06103a 85%)` }}>
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(115deg, #ffffff 0 2px, transparent 2px 14px)' }} />
          <PlayerPhoto p={p} team={team} photos={photos} className="absolute inset-x-0 bottom-0 mx-auto h-[92%] w-auto aspect-square" rounded="rounded-none" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night-900 to-transparent" />
          <div className="absolute left-2.5 top-2.5"><TeamChip team={team} size="sm" /></div>
          <div className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-night-950/70 text-orange-ipl backdrop-blur" title={p.r}><RoleIcon role={p.r} className="size-[1.1rem]" /></div>
          {rank && <div className="digits absolute bottom-1.5 left-3 text-[2.2rem] text-white/90 drop-shadow">#{rank}</div>}
        </div>
        <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
          <div className="min-w-0">
            <div className="truncate font-display text-[1.25rem] font-bold uppercase leading-tight text-white group-hover:text-orange-ipl">{p.n}</div>
            <div className="truncate text-xs text-slate-400">{p.r} · {p.fs === p.ls ? p.fs : `${p.fs}–${p.ls}`}</div>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-2">
            {stats.map(([l, v], i) => (
              <div key={l} className={`rounded-lg px-2.5 py-1.5 ${i === 0 ? 'bg-orange-ipl/12 ring-1 ring-orange-ipl/30' : 'bg-white/[0.04]'}`}>
                <div className="digits text-[1.45rem] text-white">{v}</div>
                <div className="text-[0.66rem] font-semibold uppercase tracking-wider text-slate-400">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </button>
    </TiltCard>
  )
}
