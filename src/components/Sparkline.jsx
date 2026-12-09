/** Tiny trend line; highlighted points are drawn in gold */
export default function Sparkline({ values, labels, highlight = [], color = '#ff7a1a', className = 'h-10 w-full' }) {
  const W = 160, H = 40, p = 3
  const max = Math.max(...values, 1), min = Math.min(...values, 0)
  const x = (i) => p + (i * (W - 2 * p)) / Math.max(values.length - 1, 1)
  const y = (v) => H - p - ((v - min) / (max - min || 1)) * (H - 2 * p)
  const pts = values.map((v, i) => `${x(i)},${y(v)}`).join(' ')
  const id = 'sg' + color.slice(1)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={className} aria-hidden>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".35" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <polygon points={`${x(0)},${H} ${pts} ${x(values.length - 1)},${H}`} fill={`url(#${id})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      {values.map((v, i) => highlight.includes(labels?.[i]) && <circle key={i} cx={x(i)} cy={y(v)} r="2.6" fill="#f8c548" stroke="#050c2c" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
    </svg>
  )
}
