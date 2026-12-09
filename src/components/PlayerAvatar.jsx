import { useState } from 'react'
import { initials } from '../lib/format'

/** Shows /players/<slug>.<ext> if it exists in the manifest, otherwise a team-coloured monogram. */
export default function PlayerAvatar({ player, manifest, teams, className = 'size-16', ring = true }) {
  const [broken, setBroken] = useState(false)
  if (!player) return null
  const file = manifest?.[player.s]
  const t = teams?.[player.t] || { c1: '#f5b700', c2: '#7c5a00' }
  const style = ring ? { boxShadow: `0 0 0 2px ${t.c1}, 0 0 0 4px #050914, 0 10px 30px -8px ${t.c1}` } : undefined
  if (file && !broken) {
    return <img src={`${import.meta.env.BASE_URL}players/${file}`} alt={player.n} loading="lazy" decoding="async" onError={() => setBroken(true)}
      className={`${className} shrink-0 rounded-full bg-ink-800 object-cover object-top`} style={style} />
  }
  return (
    <div aria-label={player.n} role="img" className={`${className} @container relative grid shrink-0 place-items-center overflow-hidden rounded-full font-display font-bold text-white`}
      style={{ background: `radial-gradient(circle at 30% 25%, ${t.c1}, ${t.c2} 70%, #050914)`, ...style }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full opacity-20" aria-hidden><path d="M20 10c18 22 18 58 0 80M80 10c-18 22-18 58 0 80" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" fill="none" /></svg>
      <span className="relative text-[36cqw] leading-none drop-shadow">{initials(player.n)}</span>
    </div>
  )
}
