export const ORANGE = '#ff7a1a', GOLD = '#f8c548', TURF = '#2fbf71', SKY = '#5b8cff', LEATHER = '#ff4d5a'
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)))
  return '#' + [f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, '0')).join('')
}
export function base(rem = 16) {
  const fs = Math.round(rem * 0.8)
  return {
    backgroundColor: 'transparent',
    textStyle: { fontFamily: 'Inter Variable, system-ui, sans-serif', color: '#9fb0d9', fontSize: fs },
    animationDuration: 800, animationEasing: 'cubicOut',
    tooltip: { confine: true, backgroundColor: 'rgba(6,16,58,0.96)', borderColor: 'rgba(255,122,26,0.5)', borderWidth: 1, padding: [10, 14],
      textStyle: { color: '#eef2ff', fontSize: fs }, extraCssText: 'border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.5);' },
    grid: { left: 8, right: 12, top: 24, bottom: 8, containLabel: true },
  }
}
export const ax = (rem = 16, x = {}) => ({
  axisLine: { lineStyle: { color: 'rgba(255,255,255,0.14)' } }, axisTick: { show: false },
  axisLabel: { color: '#8597c7', fontSize: Math.round(rem * 0.75), hideOverlap: true },
  splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }, ...x,
})
export const vgrad = (a, b) => ({ type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: a }, { offset: 1, color: b }] })
export const hgrad = (a, b) => ({ type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [{ offset: 0, color: b }, { offset: 1, color: a }] })
