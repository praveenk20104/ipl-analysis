import { useEffect, useState } from 'react'
import { num } from '../lib/format'

/** One 10-sided 3D drum showing digit d */
function Drum({ d }) {
  return (
    <span className="drum" aria-hidden>
      <span className="drum-inner" style={{ transform: `translateZ(-1.54em) rotateX(${-36 * d}deg)` }}>
        {Array.from({ length: 10 }, (_, i) => <span key={i} className="drum-face" style={{ transform: `rotateX(${36 * i}deg) translateZ(1.54em)` }}>{i}</span>)}
      </span>
    </span>
  )
}

/** Stadium-scoreboard number: every digit rolls on a 3D drum to its value */
export default function DrumNumber({ value, decimals = 0, suffix = '', className = '' }) {
  const [shown, setShown] = useState(null)
  useEffect(() => { const t = setTimeout(() => setShown(value), 60); return () => clearTimeout(t) }, [value])
  if (value === null || value === undefined || !Number.isFinite(value)) return <span className={className}>–</span>
  const text = decimals ? Number(value).toFixed(decimals) : num(Math.round(value))
  const startText = text.replace(/\d/g, '0')
  const cur = shown === null ? startText : text
  return (
    <span className={`inline-flex items-start leading-none ${className}`} aria-label={text + suffix} role="text">
      {cur.split('').map((c, i) => (/\d/.test(c) ? <Drum key={i + '-' + text.length} d={+c} /> : <span key={i} className="drum-sep" aria-hidden>{c}</span>))}
      {suffix && <span className="drum-sep ml-0.5 !w-auto" aria-hidden>{suffix}</span>}
    </span>
  )
}
