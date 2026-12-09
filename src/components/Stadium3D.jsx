import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'

/* ---------- procedural textures (no external assets) ---------- */
function grassTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d')
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#1d7f40' : '#239449'; g.fillRect(i * 64, 0, 64, 1024) }
  const rg = g.createRadialGradient(512, 512, 80, 512, 512, 520); rg.addColorStop(0, 'rgba(255,255,230,0.16)'); rg.addColorStop(1, 'rgba(0,10,30,0.55)')
  g.fillStyle = rg; g.fillRect(0, 0, 1024, 1024)
  g.setLineDash([16, 14]); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 4
  g.beginPath(); g.ellipse(512, 512, 290, 330, 0, 0, Math.PI * 2); g.stroke()
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
function boardTexture() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 96; const g = c.getContext('2d')
  const lg = g.createLinearGradient(0, 0, 2048, 0)
  lg.addColorStop(0, '#1f3fa8'); lg.addColorStop(0.5, '#ff7a1a'); lg.addColorStop(1, '#1f3fa8')
  g.fillStyle = lg; g.fillRect(0, 0, 2048, 96)
  g.fillStyle = '#ffffff'; g.font = '800 58px "Barlow Condensed", Arial Narrow, sans-serif'; g.textBaseline = 'middle'
  const txt = 'IPL ANALYSIS DASHBOARD   •   2008 – 2022   •   950 MATCHES   •   '
  g.fillText(txt, 20, 50); g.fillText(txt, 20 + g.measureText(txt).width, 50)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t
}
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.25, 'rgba(220,235,255,0.6)'); rg.addColorStop(1, 'rgba(160,200,255,0)')
  g.fillStyle = rg; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c)
}

function Stumps({ z }) {
  return (
    <group position={[0, 0, z]}>
      {[-0.05, 0, 0.05].map((x) => <mesh key={x} position={[x, 0.15, 0]}><cylinderGeometry args={[0.012, 0.012, 0.3, 8]} /><meshStandardMaterial color="#f6e7c8" /></mesh>)}
      <mesh position={[0, 0.305, 0]}><boxGeometry args={[0.12, 0.012, 0.012]} /><meshStandardMaterial color="#f6e7c8" /></mesh>
    </group>
  )
}

function Ground() {
  const grass = useMemo(grassTexture, []), board = useMemo(boardTexture, [])
  const boardRef = useRef()
  useFrame((_, d) => { if (boardRef.current) boardRef.current.offset.x -= d * 0.04 })
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[6.1, 96]} /><meshStandardMaterial map={grass} roughness={0.95} /></mesh>
      {/* pitch + creases */}
      <mesh position={[0, 0.012, 0]}><boxGeometry args={[0.55, 0.02, 2.4]} /><meshStandardMaterial color="#d9b57c" roughness={1} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0, 0.024, s * 0.95]}><boxGeometry args={[0.55, 0.004, 0.015]} /><meshBasicMaterial color="#ffffff" /></mesh>
          <mesh position={[0, 0.024, s * 1.12]}><boxGeometry args={[0.32, 0.004, 0.012]} /><meshBasicMaterial color="#ffffff" /></mesh>
          <Stumps z={s * 1.12} />
        </group>
      ))}
      {/* boundary rope + LED boards */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}><torusGeometry args={[5.85, 0.025, 8, 160]} /><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} /></mesh>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[6.15, 6.15, 0.3, 160, 1, true]} />
        <meshBasicMaterial map={board} side={THREE.DoubleSide} toneMapped={false} onUpdate={(m) => (boardRef.current = m.map)} />
      </mesh>
    </group>
  )
}

function Stands() {
  const lathe = useMemo(() => new THREE.LatheGeometry([new THREE.Vector2(6.4, 0), new THREE.Vector2(6.4, 0.45), new THREE.Vector2(9.6, 2.7), new THREE.Vector2(9.9, 2.75), new THREE.Vector2(9.9, 0)], 128), [])
  const crowd = useMemo(() => {
    const n = 3200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3)
    const pal = ['#ffffff', '#f9cd05', '#045093', '#d11d26', '#6a3fa0', '#f26522', '#ea1a85', '#2561ae', '#ff7a1a'].map((c) => new THREE.Color(c))
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, t = Math.random(), r = 6.55 + t * 3.0, y = 0.55 + t * 2.1 + Math.random() * 0.05
      pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3)
      const c = pal[(Math.random() * pal.length) | 0].clone().multiplyScalar(0.45 + Math.random() * 0.55); col.set([c.r, c.g, c.b], i * 3)
    }
    return { pos, col }
  }, [])
  return (
    <group>
      <mesh geometry={lathe}><meshStandardMaterial color="#0c1a52" roughness={0.9} side={THREE.DoubleSide} /></mesh>
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[crowd.pos, 3]} /><bufferAttribute attach="attributes-color" args={[crowd.col, 3]} /></bufferGeometry>
        <pointsMaterial size={0.07} vertexColors sizeAttenuation toneMapped={false} />
      </points>
    </group>
  )
}

function Floodlights() {
  const glow = useMemo(glowTexture, [])
  const towers = useMemo(() => [45, 135, 225, 315].map((deg) => {
    const a = (deg * Math.PI) / 180, head = new THREE.Vector3(Math.cos(a) * 10.4, 4.6, Math.sin(a) * 10.4), target = new THREE.Vector3(Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5)
    const dir = head.clone().sub(target); const len = dir.length()
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
    return { head, mid: head.clone().add(target).multiplyScalar(0.5), len, q, a }
  }), [])
  return (
    <group>
      {towers.map((t, i) => (
        <group key={i}>
          <mesh position={[t.head.x, 2.3, t.head.z]}><cylinderGeometry args={[0.05, 0.11, 4.6, 8]} /><meshStandardMaterial color="#5d6b8f" metalness={0.6} roughness={0.4} /></mesh>
          <mesh position={t.head} rotation={[0, -t.a + Math.PI / 2, 0]}><boxGeometry args={[1.1, 0.55, 0.08]} /><meshBasicMaterial color="#fffbe8" toneMapped={false} /></mesh>
          <sprite position={t.head} scale={[3.4, 3.4, 1]}><spriteMaterial map={glow} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.9} /></sprite>
          <mesh position={t.mid} quaternion={t.q}>
            <coneGeometry args={[3.2, t.len, 40, 1, true]} />
            <meshBasicMaterial color="#cfe0ff" transparent opacity={0.045} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* A six! The ball flies off the bat in a different direction every delivery, leaving a trail. */
function SixHit() {
  const ball = useRef(), line = useRef(), st = useRef({ t: 0, dir: 0.6, trail: [] })
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3)); g.setDrawRange(0, 0); return g }, [])
  useFrame((_, dt) => {
    const s = st.current; s.t += Math.min(dt, 0.05)
    const T = 2.4, P = 0.9
    if (s.t > T + P) { s.t = 0; s.dir += 1.9 + Math.random(); s.trail = [] }
    const k = Math.min(s.t / T, 1)
    const start = new THREE.Vector3(0, 0.35, 0.95), end = new THREE.Vector3(Math.cos(s.dir) * 8.6, 2.4, Math.sin(s.dir) * 8.6)
    const p = start.clone().lerp(end, k); p.y += Math.sin(k * Math.PI) * 3.6
    if (ball.current) { ball.current.position.copy(p); ball.current.visible = s.t < T; ball.current.rotation.x += dt * 20 }
    if (s.t < T) { s.trail.push(p.clone()); if (s.trail.length > 40) s.trail.shift() } else if (s.trail.length) s.trail.shift()
    const arr = geo.attributes.position.array; s.trail.forEach((v, i) => arr.set([v.x, v.y, v.z], i * 3))
    geo.attributes.position.needsUpdate = true; geo.setDrawRange(0, s.trail.length)
  })
  return (
    <>
      <mesh ref={ball}><sphereGeometry args={[0.09, 24, 24]} /><meshStandardMaterial color="#d4262f" emissive="#ff2a2a" emissiveIntensity={0.6} /></mesh>
      <line ref={line} geometry={geo}><lineBasicMaterial color="#ffb26b" transparent opacity={0.85} toneMapped={false} /></line>
    </>
  )
}

function Scene() {
  const g = useRef()
  useFrame((_, d) => { if (g.current) g.current.rotation.y += d * 0.05 })
  return (
    <group ref={g}>
      <Ground /><Stands /><Floodlights /><SixHit />
      <Sparkles count={40} scale={[18, 3, 18]} position={[0, 3, 0]} size={3} speed={0.4} color="#ffffff" opacity={0.8} />
    </group>
  )
}

export default function Stadium3D() {
  return (
    <Canvas dpr={[1, 1.6]} camera={{ position: [0, 7.2, 13], fov: 36 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ camera }) => camera.lookAt(0, 0.6, 0)}>
      <fog attach="fog" args={['#06103a', 15, 32]} />
      <hemisphereLight args={['#bcd3ff', '#0a1a3a', 0.9]} />
      <directionalLight position={[4, 10, 6]} intensity={1.6} color="#fff6e0" />
      <pointLight position={[0, 6, 0]} intensity={30} distance={14} color="#e8f0ff" />
      <Scene />
    </Canvas>
  )
}
