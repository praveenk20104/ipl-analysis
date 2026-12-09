import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
export function useMedia(q) {
  return useSyncExternalStore((cb) => { const m = matchMedia(q); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) }, () => matchMedia(q).matches, () => false)
}
export function useScreen() {
  const sm = useMedia('(min-width: 40rem)'), lg = useMedia('(min-width: 64rem)'), tv = useMedia('(min-width: 120rem)'), touch = useMedia('(pointer: coarse)')
  return { phone: !sm, tablet: sm && !lg, desktop: lg, tv, touch }
}
export function useLowPower() {
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const [weak] = useState(() => {
    let gl = true
    try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { gl = false }
    return (navigator.hardwareConcurrency || 8) <= 3 || (navigator.deviceMemory || 8) <= 2 || !gl
  })
  return reduced || weak
}
export function useRem() {
  const get = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
  const [px, set] = useState(get)
  useEffect(() => { const f = () => set(get()); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return px
}
/* ---- Hash router with filters:  #/players?season=2016&team=CSK ---- */
function parse() {
  const h = location.hash.replace(/^#\/?/, '')
  const [path, qs = ''] = h.split('?')
  const parts = (path || 'home').split('/').filter(Boolean).map(decodeURIComponent)
  const q = Object.fromEntries(new URLSearchParams(qs))
  return { page: parts[0] || 'home', id: parts[1], q }
}
export function useRoute() {
  const [r, set] = useState(parse)
  useEffect(() => {
    const f = () => { const n = parse(); set((o) => { if (o.page !== n.page || o.id !== n.id) scrollTo({ top: 0, behavior: 'instant' }); return n }) }
    addEventListener('hashchange', f); return () => removeEventListener('hashchange', f)
  }, [])
  return r
}
export function navigate(page, id, q) {
  const cur = parse()
  const query = { ...(q === undefined ? cur.q : q) }
  Object.keys(query).forEach((k) => (query[k] === undefined || query[k] === '' || query[k] === 'all') && delete query[k])
  const qs = new URLSearchParams(query).toString()
  location.hash = '/' + [page, id].filter(Boolean).map(encodeURIComponent).join('/') + (qs ? '?' + qs : '')
}
export function setFilter(patch) { const c = parse(); navigate(c.page, c.id, { ...c.q, ...patch }) }
export function useInView(margin = '200px') {
  const ref = useRef(null); const [seen, set] = useState(false)
  useEffect(() => {
    if (!ref.current || seen) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(ref.current); return () => io.disconnect()
  }, [seen, margin])
  return [ref, seen]
}
