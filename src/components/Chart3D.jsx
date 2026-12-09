import { lazy, Suspense, useState } from 'react'
import { Hand, RotateCcw } from 'lucide-react'
import { useInView, useScreen } from '../lib/hooks'

const GLChart = lazy(() =>
  Promise.all([import('echarts-for-react/lib/core'), import('./gl-loader.js')]).then(([core, gl]) => ({
    default: (p) => <core.default echarts={gl.default} {...p} />,
  })),
)

/** WebGL 3D chart. On touch screens the chart is "locked" so the page can scroll; tap the button to rotate/zoom. */
export default function Chart3D({ option, className = 'h-96', label }) {
  const [ref, seen] = useInView({ rootMargin: '100px' })
  const { touch } = useScreen()
  const [interact, setInteract] = useState(false)
  const [k, setK] = useState(0)
  const locked = touch && !interact
  return (
    <div ref={ref} className={`relative w-full ${className}`} role="img" aria-label={label}>
      {seen && option && (
        <Suspense fallback={<div className="absolute inset-0 grid place-items-center rounded-xl bg-white/[0.02] text-sm text-slate-400">3D engine load ho raha hai…</div>}>
          <div className="absolute inset-0" style={{ pointerEvents: locked ? 'none' : 'auto' }}>
            <GLChart key={k} option={option} notMerge style={{ height: '100%', width: '100%' }} autoResize />
          </div>
        </Suspense>
      )}
      <div className="absolute bottom-2 right-2 flex gap-2">
        {touch && (
          <button onClick={() => setInteract((v) => !v)}
            className={`flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-medium backdrop-blur ${interact ? 'border-gold-400 bg-gold-500/20 text-gold-300' : 'border-white/15 bg-ink-900/70 text-slate-200'}`}>
            <Hand className="size-3.5" />{interact ? 'Done' : 'Rotate 3D'}
          </button>
        )}
        <button onClick={() => setK((x) => x + 1)} aria-label="Reset 3D view"
          className="grid min-h-10 min-w-10 place-items-center rounded-full border border-white/15 bg-ink-900/70 text-slate-200 backdrop-blur hover:text-white">
          <RotateCcw className="size-4" />
        </button>
      </div>
    </div>
  )
}
