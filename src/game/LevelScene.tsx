import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import type { WordItem } from './words'
import { makeExtrudeGeometry, blockerGeometry } from './shapes'
import { CSG } from 'three-csg-ts'

export function LevelScene({ isRunning, word, onWallPassed, speed = 2.2, matched = false }: { isRunning: boolean; word: WordItem; onWallPassed: () => void; speed?: number; matched?: boolean }) {
  const wallRef = useRef<THREE.Mesh>(null)
  const blockerRef = useRef<THREE.Mesh>(null)

  const wallWithHole = useMemo(() => {
    // Base wall block
    const wallGeo = new THREE.BoxGeometry(3.6, 2.2, 0.4)
    const wallMesh = new THREE.Mesh(wallGeo)
    // Hole shape extruded through wall thickness
    const holeGeo = makeExtrudeGeometry(word.shape, 0.52, 1)
    const holeMesh = new THREE.Mesh(holeGeo)
    holeMesh.position.z = -0.5
    const result = CSG.subtract(wallMesh, holeMesh)
    return result.geometry
  }, [word.shape])

  const blockerGeo = useMemo(() => blockerGeometry(matched ? word.shape : 'hex'), [matched, word.shape])

  useFrame((_, delta) => {
    if (!isRunning) return
    const wall = wallRef.current
    if (!wall) return
    wall.position.x -= delta * speed
    if (wall.position.x < -6) {
      wall.position.x = 6
    }
    if (Math.abs(wall.position.x) < 0.15) {
      // pass condition only when matched true at the moment of contact
      if (matched) onWallPassed()
    }
  })

  return (
    <group>
      <mesh position={[1.5, -1.2, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <planeGeometry args={[18, 4]} />
        <meshStandardMaterial color="#20262d" />
      </mesh>
      <mesh ref={wallRef} position={[6, 0, 0]} geometry={wallWithHole}>
        <meshStandardMaterial color="#b23c2d" />
      </mesh>
      <mesh ref={blockerRef} position={[0.0, -0.2, 0.2]} geometry={blockerGeo}>
        <meshStandardMaterial color={matched ? '#3ddc84' : '#111'} />
      </mesh>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5,5,5]} intensity={0.9} />
    </group>
  )
}