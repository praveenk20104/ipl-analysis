const nf = new Intl.NumberFormat('en-IN')
export const num = (v) => (v === null || v === undefined || Number.isNaN(v) || !Number.isFinite(v) ? '–' : nf.format(v))
export const dec = (v, d = 2) => (v === null || v === undefined || Number.isNaN(v) || !Number.isFinite(v) ? '–' : Number(v).toFixed(d))
export const pct = (a, b, d = 1) => (b ? ((a / b) * 100).toFixed(d) + '%' : '–')
export const overs = (balls) => `${Math.floor(balls / 6)}.${balls % 6}`
export const initials = (name) => {
  const w = name.replace(/[^A-Za-z ]/g, ' ').split(/\s+/).filter(Boolean)
  return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : (w[0] || '?').slice(0, 2)).toUpperCase()
}
export const slugify = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
