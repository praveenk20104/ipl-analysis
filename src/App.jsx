import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useData, usePhotos } from './lib/data'
import { useRoute, setFilter } from './lib/hooks'
import { buildIndex } from './lib/agg'
import { TopNav, BottomNav, Footer } from './components/Layout'
import { Skeleton, ErrorBox } from './components/ui'
import SeasonPicker from './components/SeasonPicker'

const PAGES = {
  home: lazy(() => import('./pages/Home')), players: lazy(() => import('./pages/Players')), player: lazy(() => import('./pages/Player')),
  teams: lazy(() => import('./pages/Teams')), team: lazy(() => import('./pages/Team')), venues: lazy(() => import('./pages/Venues')),
}
const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const seen = () => { try { return sessionStorage.getItem('ipl-seasons-picked') === '1' } catch { return false } }
const markSeen = () => { try { sessionStorage.setItem('ipl-seasons-picked', '1') } catch { /* storage unavailable */ } }

function parseSeasons(q) {
  const raw = q.seasons || q.season || ''
  const ys = [...new Set(raw.split(',').map((x) => +x).filter((y) => y >= 2008 && y <= 2022))].sort()
  return ys.length === 15 ? [] : ys
}

export default function App() {
  const route = useRoute()
  const { data, error } = useData('meta', 'stats', 'matches')
  const photos = usePhotos()
  const [picker, setPicker] = useState(null) // null | 'intro' | 'edit'
  useEffect(() => {
    const hasChoice = route.q.seasons || route.q.season
    if (data && !hasChoice && !seen() && route.page === 'home') setPicker('intro')
  }, [data]) // eslint-disable-line
  const openPicker = useCallback(() => setPicker('edit'), [])
  const ctx = useMemo(() => {
    if (!data) return null
    const idx = buildIndex(data[0])
    const t = idx.teamByCode[(route.q.team || '').toLowerCase()]
    return { idx, rows: data[1], M: data[2], photos, filters: { seasons: parseSeasons(route.q), team: t === undefined ? 'all' : t }, route, openPicker }
  }, [data, photos, route, openPicker])
  const page = PAGES[route.page] ? route.page : 'home'
  const Page = PAGES[page]
  return (
    <div className="sky min-h-dvh">
      <TopNav page={page} />
      <main className="mx-auto max-w-[1320px] px-4 pb-28 sm:px-6 lg:pb-0 3xl:max-w-[1800px]">
        {error ? <div className="pt-8"><ErrorBox error={error} /></div> : !ctx ? <div className="grid gap-5 pt-8"><Skeleton className="h-80" /><Skeleton className="h-28" /></div> : (
          <Ctx.Provider value={ctx}>
            <AnimatePresence mode="wait">
              <motion.div key={page + (route.id || '')} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }}>
                <Suspense fallback={<div className="grid gap-5 pt-8"><Skeleton className="h-80" /></div>}><Page /></Suspense>
              </motion.div>
            </AnimatePresence>
            <SeasonPicker open={!!picker} intro={picker === 'intro'} idx={ctx.idx} current={ctx.filters.seasons}
              onClose={() => { markSeen(); setPicker(null) }}
              onApply={(ys) => { markSeen(); setPicker(null); setFilter({ seasons: ys.length ? ys.join(',') : undefined, season: undefined }) }} />
          </Ctx.Provider>
        )}
      </main>
      <Footer />
      <BottomNav page={page} />
    </div>
  )
}
