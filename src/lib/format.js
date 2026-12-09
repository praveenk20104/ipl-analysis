const nf = new Intl.NumberFormat('en-IN')
export const num = (v) => (v === null || v === undefined || Number.isNaN(v) ? '–' : nf.format(v))
export const dec = (v, d = 2) => (v === null || v === undefined || Number.isNaN(v) ? '–' : Number(v).toFixed(d))
export const pctf = (a, b, d = 1) => (b ? ((a / b) * 100).toFixed(d) + '%' : '–')
export const overs = (balls) => `${Math.floor(balls / 6)}.${balls % 6}`
export const sr = (runs, balls) => (balls ? (runs / balls) * 100 : null)
export const eco = (runs, balls) => (balls ? runs / (balls / 6) : null)
export const initials = (name) => name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
