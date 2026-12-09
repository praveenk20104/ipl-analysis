import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

function Stitches({ radius = 1.005, offset = 0.07, count = 64 }) {
  const ref = useRef()
  const mats = useMemo(() => {
    const dummy = new THREE.Object3D(); const arr = []
    for (const side of [-1, 1]) {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2
        const y = side * offset
        const r = Math.sqrt(radius * radius - y * y)
        dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r)
        dummy.lookAt(0, y, 0)
        dummy.rotateZ(side * 0.55)
        dummy.updateMatrix(); arr.push(dummy.matrix.clone())
      }
    }
    return arr
  }, [radius, offset, count])
  return (
    <instancedMesh ref={ref} args={[null, null, mats.length]} onUpdate={(m) => { mats.forEach((mx, i) => m.setMatrixAt(i, mx)); m.instanceMatrix.needsUpdate = true }}>
      <boxGeometry args={[0.012, 0.055, 0.012]} />
      <meshStandardMaterial color="#fff6df" roughness={0.6} />
    </instancedMesh>
  )
}

function Ball() {
  const g = useRef()
  useFrame((s, d) => { if (g.current) { g.current.rotation.y += d * 0.35; g.current.rotation.x = Math.sin(s.clock.elapsedTime * 0.4) * 0.25 + 0.35 } })
  return (
    <group ref={g} rotation={[0.4, 0, 0.5]}>
      <mesh castShadow>
        <sphereGeometry args={[1, 96, 96]} />
        <meshPhysicalMaterial color="#b3121b" roughness={0.42} clearcoat={0.6} clearcoatRoughness={0.35} sheen={0.4} sheenColor="#ff6b5b" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.003, 0.028, 16, 160]} />
        <meshStandardMaterial color="#f3e7c9" roughness={0.7} />
      </mesh>
      <Stitches />
    </group>
  )
}

function Orbit() {
  const ref = useRef()
  const pts = useMemo(() => {
    const n = 15, arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; arr.set([Math.cos(a) * 1.75, Math.sin(a * 3) * 0.08, Math.sin(a) * 1.75], i * 3) }
    return arr
  }, [])
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y -= d * 0.18 })
  return (
    <group ref={ref} rotation={[0.35, 0, -0.15]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.75, 0.004, 8, 200]} />
        <meshBasicMaterial color="#f5b700" transparent opacity={0.55} />
      </mesh>
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[pts, 3]} /></bufferGeometry>
        <pointsMaterial color="#ffe08a" size={0.07} sizeAttenuation />
      </points>
    </group>
  )
}

export default function Hero3D() {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 4.6], fov: 40 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff3d6" />
      <pointLight position={[-4, -2, 2]} intensity={18} color="#38e1ff" distance={10} />
      <pointLight position={[3, -3, -2]} intensity={14} color="#f5b700" distance={10} />
      <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.6}><Ball /><Orbit /></Float>
      <Sparkles count={60} scale={[6, 4, 3]} size={2.2} speed={0.35} color="#ffd24d" opacity={0.7} />
    </Canvas>
  )
}
