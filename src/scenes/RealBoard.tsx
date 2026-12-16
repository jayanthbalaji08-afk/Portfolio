import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

// The textures are renders of the real KiCad board (50 x 50 mm, centred, 1376 px = 62.43 mm).
const BOARD = 3 // scene units for the 50 mm board edge
const PLANE = BOARD * (62.43 / 50)
const THICK = BOARD * (1.6 / 50)
const RADIUS = BOARD * (4 / 50)

function slab() {
  const h = BOARD / 2
  const s = new THREE.Shape()
  s.moveTo(-h + RADIUS, -h)
  s.lineTo(h - RADIUS, -h); s.quadraticCurveTo(h, -h, h, -h + RADIUS)
  s.lineTo(h, h - RADIUS); s.quadraticCurveTo(h, h, h - RADIUS, h)
  s.lineTo(-h + RADIUS, h); s.quadraticCurveTo(-h, h, -h, h - RADIUS)
  s.lineTo(-h, -h + RADIUS); s.quadraticCurveTo(-h, -h, -h + RADIUS, -h)
  const g = new THREE.ExtrudeGeometry(s, { depth: THICK, bevelEnabled: false })
  g.rotateX(-Math.PI / 2)
  g.translate(0, -THICK / 2, 0)
  return g
}

/** The actual flight-controller board, textured from the KiCad render. */
export default function RealBoard({ spin = 0, tilt = 0 }: { spin?: number; tilt?: number }) {
  const [top, bottom] = useTexture([
    `${import.meta.env.BASE_URL}projects/pcb/fc-top-3d.png`,
    `${import.meta.env.BASE_URL}projects/pcb/fc-bottom-3d.png`,
  ])
  const geo = useMemo(slab, [])
  useMemo(() => {
    for (const t of [top, bottom]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8 }
  }, [top, bottom])
  const g = useRef<THREE.Group>(null!)
  useFrame((_, dt) => { if (spin) g.current.rotation.y += dt * spin })
  return (
    <group ref={g} rotation={[tilt, 0, 0]}>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial color="#1d3a2b" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, THICK / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PLANE, PLANE]} />
        <meshBasicMaterial map={top} transparent alphaTest={0.4} toneMapped={false} />
      </mesh>
      <mesh position={[0, -THICK / 2 - 0.002, 0]} rotation={[Math.PI / 2, 0, Math.PI]}>
        <planeGeometry args={[PLANE, PLANE]} />
        <meshBasicMaterial map={bottom} transparent alphaTest={0.4} toneMapped={false} />
      </mesh>
    </group>
  )
}
