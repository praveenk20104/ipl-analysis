import { lazy, Suspense, useState } from 'react'
import { Hand, RotateCcw } from 'lucide-react'
import { useInView, useScreen } from '../lib/hooks'
const GL = lazy(() => Promise.all([import('echarts-for-react/lib/core'), import('./gl-loader.js')]).then(([c, g]) => ({ default: (p) => <c.default echarts={g.default} {...p} /> })))
export default function Chart3D({ option, className = 'h-96', label }) {
  const [ref, seen] = useInView('100px'); const { touch } = useScreen(); const [on, setOn] = useState(false); const [k, setK] = useState(0)
  return (
    <div ref={ref} className={`relative w-full ${className}`} role="img" aria-label={label}>
      {seen && option && <Suspense fallback={<div className="absolute inset-0 grid place-items-center text-sm text-slate-400">3D load ho raha hai…</div>}>
        <div className="absolute inset-0" style={{ pointerEvents: touch && !on ? 'none' : 'auto' }}><GL key={k} option={option} notMerge style={{ height: '100%', width: '100%' }} autoResize /></div>
      </Suspense>}
      <div className="absolute bottom-3 right-3 flex gap-2">
        {touch && <button onClick={() => setOn((v) => !v)} className={`flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium backdrop-blur ${on ? 'border-orange-ipl bg-orange-ipl/20 text-white' : 'border-white/15 bg-night-900/80 text-slate-200'}`}><Hand className="size-4" />{on ? 'Done' : 'Rotate 3D'}</button>}
        <button onClick={() => setK((x) => x + 1)} aria-label="Reset view" className="grid size-11 place-items-center rounded-full border border-white/15 bg-night-900/80 text-slate-200 backdrop-blur hover:text-white"><RotateCcw className="size-4" /></button>
      </div>
    </div>
  )
}
