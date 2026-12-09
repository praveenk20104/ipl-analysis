import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useScreen, useLowPower } from '../lib/hooks'

/** Card that tilts in 3D following the pointer (desktop only), with a moving light sheen. */
export default function TiltCard({ children, className = '', color = '#f5b700' }) {
  const { touch } = useScreen(); const low = useLowPower()
  const x = useMotionValue(0.5), y = useMotionValue(0.5)
  const rx = useSpring(useTransform(y, [0, 1], [7, -7]), { stiffness: 160, damping: 18 })
  const ry = useSpring(useTransform(x, [0, 1], [-9, 9]), { stiffness: 160, damping: 18 })
  const sheen = useTransform([x, y], ([a, b]) => `radial-gradient(28rem circle at ${a * 100}% ${b * 100}%, ${color}26, transparent 45%)`)
  const off = touch || low
  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        onPointerMove={off ? undefined : (e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width); y.set((e.clientY - r.top) / r.height) }}
        onPointerLeave={() => { x.set(0.5); y.set(0.5) }}
        style={off ? undefined : { rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="glass relative h-full overflow-hidden rounded-3xl">
        {!off && <motion.div className="pointer-events-none absolute inset-0" style={{ background: sheen }} />}
        <div className="relative h-full" style={off ? undefined : { transform: 'translateZ(30px)' }}>{children}</div>
      </motion.div>
    </div>
  )
}
