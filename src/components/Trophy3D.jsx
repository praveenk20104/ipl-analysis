import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

/* Original trophy design built from primitives (no external models) */
function Trophy({ ribbon = '#ff7a1a' }) {
  const ref = useRef()
  const cup = useMemo(() => {
    const pts = [[0.0, 0], [0.18, 0], [0.2, 0.04], [0.12, 0.12], [0.09, 0.32], [0.1, 0.44], [0.22, 0.52], [0.42, 0.66], [0.56, 0.9], [0.62, 1.18], [0.64, 1.36], [0.6, 1.38], [0.56, 1.2], [0.5, 0.95], [0.0, 0.9]]
    return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96)
  }, [])
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.45 })
  const gold = <meshStandardMaterial color="#f2c14e" metalness={1} roughness={0.22} envMapIntensity={1.4} />
  return (
    <group ref={ref} position={[0, -0.95, 0]}>
      {/* plinth */}
      <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.62, 0.7, 0.32, 64]} /><meshStandardMaterial color="#0b1a50" metalness={0.3} roughness={0.35} /></mesh>
      <mesh position={[0, 0.33, 0]}><cylinderGeometry args={[0.55, 0.6, 0.06, 64]} />{gold}</mesh>
      <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.705, 0.705, 0.08, 64, 1, true]} /><meshStandardMaterial color={ribbon} emissive={ribbon} emissiveIntensity={0.6} side={THREE.DoubleSide} /></mesh>
      {/* cup */}
      <mesh geometry={cup} position={[0, 0.36, 0]}>{gold}</mesh>
      {/* handles */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.66, 1.42, 0]} rotation={[0, 0, s * 0.25]}>
          <torusGeometry args={[0.2, 0.035, 16, 48, Math.PI * 1.25]} />{gold}
        </mesh>
      ))}
      {/* cricket ball finial */}
      <mesh position={[0, 1.86, 0]}><sphereGeometry args={[0.12, 32, 32]} /><meshStandardMaterial color="#c81e28" roughness={0.35} metalness={0.1} /></mesh>
      <mesh position={[0, 1.86, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.121, 0.008, 8, 48]} /><meshStandardMaterial color="#fff3d6" /></mesh>
    </group>
  )
}

function Confetti({ colors }) {
  const ref = useRef(); const n = 140
  const data = useMemo(() => Array.from({ length: n }, () => ({
    x: (Math.random() - 0.5) * 5, y: Math.random() * 5 - 1.5, z: (Math.random() - 0.5) * 3 - 0.5, s: 0.25 + Math.random() * 0.5, r: Math.random() * 6, rs: (Math.random() - 0.5) * 6,
  })), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const cols = useMemo(() => { const arr = new Float32Array(n * 3); data.forEach((_, i) => { const c = new THREE.Color(colors[i % colors.length]); arr.set([c.r, c.g, c.b], i * 3) }); return arr }, [data, colors])
  useFrame((_, dt) => {
    if (!ref.current) return
    data.forEach((p, i) => {
      p.y -= dt * p.s; p.r += dt * p.rs; if (p.y < -2) p.y = 3
      dummy.position.set(p.x + Math.sin(p.y * 2 + i) * 0.1, p.y, p.z); dummy.rotation.set(p.r, p.r * 0.7, 0); dummy.updateMatrix(); ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[null, null, n]}>
      <planeGeometry args={[0.06, 0.1]}><instancedBufferAttribute attach="attributes-color" args={[cols, 3]} /></planeGeometry>
      <meshBasicMaterial vertexColors side={THREE.DoubleSide} toneMapped={false} />
    </instancedMesh>
  )
}

export default function Trophy3D({ c1 = '#ff7a1a', c2 = '#1f3fa8', confetti = true }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.3, 5.2], fov: 36 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.35} />
      <spotLight position={[3, 5, 4]} angle={0.5} penumbra={0.8} intensity={60} color="#fff4d6" />
      <pointLight position={[-3, 1, 2]} intensity={14} color={c1} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={6} position={[0, 4, 2]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={3} position={[0, 0.5, 5]} scale={[5, 1.2, 1]} color="#fff1cc" />
        <Lightformer form="rect" intensity={2.5} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} color="#ffe2a8" />
        <Lightformer form="rect" intensity={2} position={[4, 0, 1]} rotation-y={-Math.PI / 2} scale={[4, 3, 1]} color={c1} />
        <Lightformer form="ring" intensity={1.5} position={[0, -2, 3]} scale={2} color="#9ab8ff" />
      </Environment>
      <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.35}><Trophy ribbon={c1} /></Float>
      {confetti && <Confetti colors={[c1, c2, '#f8c548', '#ffffff']} />}
      <Sparkles count={30} scale={[4, 3, 2]} size={2.5} speed={0.3} color="#ffe08a" />
    </Canvas>
  )
}
