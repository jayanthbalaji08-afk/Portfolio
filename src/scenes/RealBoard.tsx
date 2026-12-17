import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

// Textures are KiCad renders of the real boards. Sizes are in scene units.
type Cfg = { top: string; bottom: string; w: number; h: number; plane: [number, number]; thick: number; radius: number; color: string }
const fcScale = 3 / 50 // 50 mm board edge = 3 units
const buckW = 3.4 // 30.6 mm board = 3.4 units
const CONFIGS: Record<string, Cfg> = {
  // render is 1376 px = 62.43 mm, board centred
  'stm32-fc': { top: 'fc-top-3d.png', bottom: 'fc-bottom-3d.png', w: 3, h: 3, plane: [3 * (62.43 / 50), 3 * (62.43 / 50)], thick: 1.6 * fcScale, radius: 4 * fcScale, color: '#1d3a2b' },
  // render is cropped to the board outline (1542 x 564 px)
  'buck-5v': { top: 'buck-top-3d.png', bottom: 'buck-bottom-3d.png', w: buckW, h: (buckW * 564) / 1542, plane: [buckW, (buckW * 564) / 1542], thick: 1.6 * (buckW / 30.63), radius: 0, color: '#1d3a2b' },
}
export const isRealBoard = (id: string) => id in CONFIGS

function slab(W: number, H: number, R: number, T: number) {
  const hw = W / 2, hh = H / 2
  const s = new THREE.Shape()
  s.moveTo(-hw + R, -hh)
  s.lineTo(hw - R, -hh); if (R) s.quadraticCurveTo(hw, -hh, hw, -hh + R)
  s.lineTo(hw, hh - R); if (R) s.quadraticCurveTo(hw, hh, hw - R, hh)
  s.lineTo(-hw + R, hh); if (R) s.quadraticCurveTo(-hw, hh, -hw, hh - R)
  s.lineTo(-hw, -hh + R); if (R) s.quadraticCurveTo(-hw, -hh, -hw + R, -hh)
  const g = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false })
  g.rotateX(-Math.PI / 2)
  g.translate(0, -T / 2, 0)
  return g
}

/** The actual flight-controller board, textured from the KiCad render. */
export default function RealBoard({ id = 'stm32-fc', spin = 0, tilt = 0 }: { id?: string; spin?: number; tilt?: number }) {
  const c = CONFIGS[id] ?? CONFIGS['stm32-fc']
  const THICK = c.thick
  const [top, bottom] = useTexture([
    `${import.meta.env.BASE_URL}projects/pcb/${c.top}`,
    `${import.meta.env.BASE_URL}projects/pcb/${c.bottom}`,
  ])
  const geo = useMemo(() => slab(c.w, c.h, c.radius, c.thick), [c])
  useMemo(() => {
    for (const t of [top, bottom]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8 }
  }, [top, bottom])
  const g = useRef<THREE.Group>(null!)
  useFrame((_, dt) => { if (spin) g.current.rotation.y += dt * spin })
  return (
    <group ref={g} rotation={[tilt, 0, 0]}>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial color={c.color} roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, THICK / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={c.plane} />
        <meshBasicMaterial map={top} transparent alphaTest={0.4} toneMapped={false} />
      </mesh>
      <mesh position={[0, -THICK / 2 - 0.002, 0]} rotation={[Math.PI / 2, 0, Math.PI]}>
        <planeGeometry args={c.plane} />
        <meshBasicMaterial map={bottom} transparent alphaTest={0.4} toneMapped={false} />
      </mesh>
    </group>
  )
}
