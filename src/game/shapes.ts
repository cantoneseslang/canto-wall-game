import * as THREE from 'three'

export type ShapeKind = 'circle' | 'star' | 'hex' | 'square' | 'triangle'

export function makeShape(kind: ShapeKind, radius = 0.5): THREE.Shape {
  switch (kind) {
    case 'circle': {
      const shape = new THREE.Shape()
      shape.absarc(0, 0, radius, 0, Math.PI * 2, false)
      return shape
    }
    case 'square': {
      const s = radius * Math.SQRT2
      const shape = new THREE.Shape()
      shape.moveTo(-s, -s)
      shape.lineTo(s, -s)
      shape.lineTo(s, s)
      shape.lineTo(-s, s)
      shape.lineTo(-s, -s)
      return shape
    }
    case 'triangle': {
      const shape = new THREE.Shape()
      const h = radius * Math.sqrt(3)
      shape.moveTo(0, h)
      shape.lineTo(-radius * 1.2, -h * 0.6)
      shape.lineTo(radius * 1.2, -h * 0.6)
      shape.lineTo(0, h)
      return shape
    }
    case 'hex': {
      const shape = new THREE.Shape()
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        const x = Math.cos(a) * radius
        const y = Math.sin(a) * radius
        if (i === 0) shape.moveTo(x, y)
        else shape.lineTo(x, y)
      }
      shape.closePath()
      return shape
    }
    case 'star': {
      const shape = new THREE.Shape()
      const spikes = 5
      const outer = radius
      const inner = radius * 0.45
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outer : inner
        const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2
        const x = Math.cos(a) * r
        const y = Math.sin(a) * r
        if (i === 0) shape.moveTo(x, y)
        else shape.lineTo(x, y)
      }
      shape.closePath()
      return shape
    }
  }
}

export function makeExtrudeGeometry(kind: ShapeKind, radius = 0.5, depth = 0.6) {
  const shape = makeShape(kind, radius)
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
}

export function blockerGeometry(kind: ShapeKind): THREE.BufferGeometry {
  // Slight thickness
  return makeExtrudeGeometry(kind, 0.55, 0.5)
}