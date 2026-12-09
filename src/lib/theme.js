export const GOLD = '#f5b700'
export const CYAN = '#38e1ff'
export const PALETTE = ['#f5b700', '#38e1ff', '#ff5d73', '#7c8cff', '#3ddc97', '#ff9f43', '#c084fc', '#94a3b8']

export function baseOption(rem = 16) {
  const fs = Math.round(rem * 0.78)
  return {
    backgroundColor: 'transparent',
    color: PALETTE,
    textStyle: { fontFamily: 'Inter Variable, system-ui, sans-serif', color: '#aab3cc', fontSize: fs },
    animationDuration: 900,
    animationEasing: 'cubicOut',
    tooltip: {
      confine: true,
      backgroundColor: 'rgba(10,16,34,0.95)',
      borderColor: 'rgba(245,183,0,0.35)',
      borderWidth: 1,
      padding: [8, 12],
      textStyle: { color: '#e8ecf8', fontSize: fs },
      extraCssText: 'border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.5);backdrop-filter:blur(8px);',
    },
    grid: { left: 8, right: 12, top: 28, bottom: 8, containLabel: true },
  }
}
export const axis = (rem = 16, extra = {}) => ({
  axisLine: { lineStyle: { color: 'rgba(255,255,255,0.15)' } },
  axisTick: { show: false },
  axisLabel: { color: '#8e98b5', fontSize: Math.round(rem * 0.72), hideOverlap: true },
  splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)', type: 'dashed' } },
  ...extra,
})
export const gradBar = (c1, c2) => ({ type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }] })
export const gradBarH = (c1, c2) => ({ type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [{ offset: 0, color: c2 }, { offset: 1, color: c1 }] })
