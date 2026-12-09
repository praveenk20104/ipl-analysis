import { lazy, Suspense } from 'react'
import { useInView } from '../lib/hooks'
const EChart = lazy(() => Promise.all([import('echarts-for-react/lib/core'), import('echarts')]).then(([c, e]) => ({ default: (p) => <c.default echarts={e} {...p} /> })))
export default function Chart({ option, className = 'h-72', label, onEvents }) {
  const [ref, seen] = useInView()
  return (
    <div ref={ref} className={`relative w-full ${className}`} role="img" aria-label={label}>
      {seen && option && <Suspense fallback={<div className="absolute inset-0 animate-pulse rounded-xl bg-white/[0.03]" />}>
        <EChart option={option} notMerge lazyUpdate style={{ height: '100%', width: '100%' }} onEvents={onEvents} autoResize />
      </Suspense>}
    </div>
  )
}
