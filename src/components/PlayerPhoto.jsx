import { useState } from 'react'
import KitAvatar from './KitAvatar'

/** Real photo if registered in /players/manifest.json, otherwise the illustrated kit portrait. */
export default function PlayerPhoto({ p, team, photos, className = 'size-16', rounded = 'rounded-full', showCredit = false }) {
  const [bad, setBad] = useState(false)
  const entry = photos?.[p.s]
  const src = typeof entry === 'string' ? entry : entry?.src
  const credit = typeof entry === 'object' ? entry?.credit : null
  const url = src && (/^https?:/.test(src) ? src : `${import.meta.env.BASE_URL}players/${src}`)
  return (
    <div className={`${className} ${rounded} relative shrink-0 overflow-hidden bg-night-800`} style={{ boxShadow: `0 0 0 2px ${team?.c1 || '#1f3fa8'}` }}>
      {url && !bad
        ? <img src={url} alt={p.n} title={credit || p.n} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setBad(true)} className="size-full object-cover object-top" />
        : <KitAvatar name={p.n} c1={team?.c1} c2={team?.c2} className="size-full" />}
      {showCredit && credit && url && !bad && <span className="absolute bottom-1 right-1 max-w-[95%] truncate rounded bg-black/60 px-1.5 py-0.5 text-[0.6rem] text-white/80">{credit}</span>}
    </div>
  )
}
