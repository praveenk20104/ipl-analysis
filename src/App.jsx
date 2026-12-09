import { createContext, lazy, Suspense, useContext, useMemo } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useData, usePhotos } from './lib/data'
import { useRoute } from './lib/hooks'
import { buildIndex } from './lib/agg'
import { TopNav, BottomNav, Footer } from './components/Layout'
import { Skeleton, ErrorBox } from './components/ui'

const PAGES = {
  home: lazy(() => import('./pages/Home')), players: lazy(() => import('./pages/Players')), player: lazy(() => import('./pages/Player')),
  teams: lazy(() => import('./pages/Teams')), team: lazy(() => import('./pages/Team')), venues: lazy(() => import('./pages/Venues')), data: lazy(() => import('./pages/DataPage')),
}
const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

export default function App() {
  const route = useRoute()
  const { data, error } = useData('meta', 'stats', 'matches')
  const photos = usePhotos()
  const ctx = useMemo(() => {
    if (!data) return null
    const idx = buildIndex(data[0])
    const season = /^20(0[89]|1\d|2[0-2])$/.test(route.q.season || '') ? +route.q.season : 'all'
    const t = idx.teamByCode[(route.q.team || '').toLowerCase()]
    return { idx, rows: data[1], M: data[2], photos, filters: { season, team: t === undefined ? 'all' : t }, route }
  }, [data, photos, route])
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
          </Ctx.Provider>
        )}
      </main>
      <Footer />
      <BottomNav page={page} />
    </div>
  )
}
