import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

export function useMedia(query) {
  return useSyncExternalStore(
    (cb) => { const m = window.matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** sm < 640, md < 1024, lg < 1536, xl < 1920, tv >= 1920 */
export function useScreen() {
  const md = useMedia('(min-width: 640px)')
  const lg = useMedia('(min-width: 1024px)')
  const xl = useMedia('(min-width: 1536px)')
  const tv = useMedia('(min-width: 1920px)')
  const touch = useMedia('(pointer: coarse)')
  return { phone: !md, tablet: md && !lg, desktop: lg, xl, tv, touch, size: tv ? 'tv' : xl ? 'xl' : lg ? 'lg' : md ? 'md' : 'sm' }
}

/** Low-power devices & reduced-motion users get lighter visuals (no WebGL hero, no auto-rotate) */
export function useLowPower() {
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const [weak] = useState(() => {
    const c = navigator.hardwareConcurrency || 8
    const mem = navigator.deviceMemory || 8
    let webgl = true
    try { const cv = document.createElement('canvas'); webgl = !!(cv.getContext('webgl2') || cv.getContext('webgl')) } catch { webgl = false }
    return c <= 3 || mem <= 2 || !webgl
  })
  return reduced || weak
}

export function useRemPx() {
  const [px, set] = useState(() => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)
  useEffect(() => {
    const f = () => set(parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)
    window.addEventListener('resize', f); return () => window.removeEventListener('resize', f)
  }, [])
  return px
}

/** Tiny hash router: #/players/v-kohli → ['players','v-kohli'] */
export function useRoute() {
  const get = () => (window.location.hash.replace(/^#\/?/, '') || 'overview').split('/').map(decodeURIComponent)
  const [r, set] = useState(get)
  useEffect(() => {
    const f = () => { const n = get(); set((o) => { if (o[0] !== n[0]) window.scrollTo({ top: 0, behavior: 'instant' }); return n }) }
    window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f)
  }, [])
  return r
}
export const go = (...parts) => { window.location.hash = '/' + parts.map(encodeURIComponent).join('/') }

export function useInView(opts = { rootMargin: '200px' }) {
  const ref = useRef(null)
  const [seen, set] = useState(false)
  useEffect(() => {
    if (!ref.current || seen) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect() } }, opts)
    io.observe(ref.current); return () => io.disconnect()
  }, [seen]) // eslint-disable-line
  return [ref, seen]
}
