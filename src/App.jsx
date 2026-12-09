import { lazy, Suspense } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Layout from './components/Layout'
import { useRoute } from './lib/hooks'
import { Skeleton } from './components/ui'

const pages = {
  overview: lazy(() => import('./pages/Overview')),
  players: lazy(() => import('./pages/Players')),
  teams: lazy(() => import('./pages/Teams')),
  venues: lazy(() => import('./pages/Venues')),
  about: lazy(() => import('./pages/About')),
}

export default function App() {
  const [page, ...params] = useRoute()
  const Page = pages[page] || pages.overview
  const id = pages[page] ? page : 'overview'
  return (
    <Layout page={id}>
      <AnimatePresence mode="wait">
        <motion.div key={id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
          <Suspense fallback={<div className="grid gap-4"><Skeleton className="h-48" /><Skeleton className="h-72" /></div>}>
            <Page params={params} />
          </Suspense>
        </motion.div>
      </AnimatePresence>
    </Layout>
  )
}
