import { useState } from 'react'
import KitAvatar from './KitAvatar'

/** Real photo if one is registered in /players/manifest.json, otherwise the illustrated kit portrait. */
export default function PlayerPhoto({ p, team, photos, className = 'size-16', rounded = 'rounded-full' }) {
  const [bad, setBad] = useState(false)
  const src = photos?.[p.s]
  const url = src && (/^https?:/.test(src) ? src : `${import.meta.env.BASE_URL}players/${src}`)
  return (
    <div className={`${className} ${rounded} relative shrink-0 overflow-hidden bg-night-800`} style={{ boxShadow: `0 0 0 2px ${team?.c1 || '#1f3fa8'}` }}>
      {url && !bad
        ? <img src={url} alt={p.n} loading="lazy" decoding="async" onError={() => setBad(true)} className="size-full object-cover object-top" />
        : <KitAvatar name={p.n} c1={team?.c1} c2={team?.c2} className="size-full" />}
    </div>
  )
}
