import { lazy, Suspense } from 'react'
import { useInView } from '../lib/hooks'

const EChart = lazy(() =>
  Promise.all([import('echarts-for-react/lib/core'), import('echarts')]).then(([core, echarts]) => ({
    default: (p) => <core.default echarts={echarts} {...p} />,
  })),
)

/** Responsive, lazily-mounted ECharts. Height comes from className so it adapts per breakpoint. */
export default function Chart({ option, className = 'h-72', onEvents, label }) {
  const [ref, seen] = useInView()
  return (
    <div ref={ref} className={`relative w-full ${className}`} role="img" aria-label={label}>
      {seen && option && (
        <Suspense fallback={<div className="absolute inset-0 animate-pulse rounded-xl bg-white/[0.03]" />}>
          <EChart option={option} notMerge lazyUpdate style={{ height: '100%', width: '100%' }} opts={{ renderer: 'canvas' }} onEvents={onEvents} autoResize />
        </Suspense>
      )}
    </div>
  )
}
