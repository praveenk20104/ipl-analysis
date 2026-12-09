import { useId } from 'react'
import { shade } from '../lib/theme'
import { initials } from '../lib/format'

/** Original illustrated player portrait: helmet + team kit in franchise colours. Used when no photo is supplied. */
export default function KitAvatar({ name, c1 = '#1f3fa8', c2 = '#f8c548', className = '' }) {
  const id = useId().replace(/:/g, '')
  const helmet = shade(c1, -0.35), visor = shade(c1, -0.6), jersey = c1, jerseyDark = shade(c1, -0.35)
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={name}>
      <defs>
        <radialGradient id={`bg${id}`} cx="50%" cy="35%" r="75%"><stop offset="0" stopColor={shade(c1, 0.15)} stopOpacity=".55" /><stop offset="1" stopColor="#040a26" /></radialGradient>
        <linearGradient id={`j${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={jersey} /><stop offset="1" stopColor={jerseyDark} /></linearGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={shade(helmet, 0.35)} /><stop offset=".55" stopColor={helmet} /><stop offset="1" stopColor={shade(helmet, -0.4)} /></linearGradient>
      </defs>
      <rect width="120" height="120" fill={`url(#bg${id})`} />
      <path d="M60 4 L66 4 L40 120 L34 120 Z" fill="#fff" opacity=".04" /><path d="M82 4 L86 4 L60 120 L56 120 Z" fill="#fff" opacity=".03" />
      {/* jersey */}
      <path d="M8 120 C10 94 27 83 45 80 L75 80 C93 83 110 94 112 120 Z" fill={`url(#j${id})`} />
      <path d="M8 120 C10 104 16 96 24 91 L30 120 Z" fill={c2} opacity=".85" /><path d="M112 120 C110 104 104 96 96 91 L90 120 Z" fill={c2} opacity=".85" />
      <path d="M45 80 L60 99 L75 80" stroke={c2} strokeWidth="5" fill="none" strokeLinejoin="round" />
      <rect x="52" y="66" width="16" height="16" rx="5" fill="#0a1236" />
      {/* helmet */}
      <path d="M40 64 Q37 72 44 77 L76 77 Q83 72 80 64 Z" fill="#0a1236" />
      <g stroke="#cfd8ea" strokeWidth="2.2" strokeLinecap="round">
        <path d="M41 63 Q60 70 79 63" fill="none" /><path d="M43 70 Q60 76 77 70" fill="none" />
        <path d="M50 61v14M60 62v15M70 61v14" />
      </g>
      <path d="M31 52 C31 27 45 15 61 15 C79 15 91 29 91 49 L91 56 L31 56 Z" fill={`url(#h${id})`} />
      <path d="M27 53 L94 53 Q99 55 98 60 L30 60 Q25 57 27 53 Z" fill={visor} />
      <ellipse cx="34" cy="58" rx="6" ry="8" fill={helmet} stroke={shade(helmet, -0.4)} /><ellipse cx="87" cy="58" rx="6" ry="8" fill={helmet} stroke={shade(helmet, -0.4)} />
      <path d="M43 24 C50 18 62 17 70 20" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="61" cy="40" r="5.5" fill={c2} /><circle cx="61" cy="40" r="2.2" fill={helmet} />
      <text x="60" y="114" textAnchor="middle" fontFamily="Barlow Condensed, Arial Narrow, sans-serif" fontWeight="800" fontSize="15" fill="#fff" letterSpacing="1">{initials(name)}</text>
    </svg>
  )
}
