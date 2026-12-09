import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useScreen, useLowPower } from '../lib/hooks'
export default function TiltCard({ children, className = '', glow = '#ff7a1a', max = 8 }) {
  const { touch } = useScreen(); const low = useLowPower(); const off = touch || low
  const x = useMotionValue(0.5), y = useMotionValue(0.5)
  const rx = useSpring(useTransform(y, [0, 1], [max, -max]), { stiffness: 180, damping: 18 })
  const ry = useSpring(useTransform(x, [0, 1], [-max, max]), { stiffness: 180, damping: 18 })
  const sheen = useTransform([x, y], ([a, b]) => `radial-gradient(22rem circle at ${a * 100}% ${b * 100}%, ${glow}30, transparent 50%)`)
  return (
    <div style={{ perspective: 1000 }} className={className}>
      <motion.div onPointerMove={off ? undefined : (e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width); y.set((e.clientY - r.top) / r.height) }}
        onPointerLeave={() => { x.set(0.5); y.set(0.5) }} style={off ? undefined : { rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className="relative h-full">
        {children}
        {!off && <motion.div className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: sheen, borderRadius: 'inherit' }} />}
      </motion.div>
    </div>
  )
}
