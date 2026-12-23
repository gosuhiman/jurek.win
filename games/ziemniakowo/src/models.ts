import * as T from 'three'

// Shared geometry and materials keep repeated pieces cheap to create.
const paints = new Map<number, T.MeshStandardMaterial>()
const sphere = new T.SphereGeometry(1, 16, 12)
const gem = new T.IcosahedronGeometry(1, 1)

export function part(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  color: number,
  x: number,
  y: number,
  z: number,
) {
  let material = paints.get(color)
  if (!material) {
    material = new T.MeshStandardMaterial({ color, roughness: 0.72, flatShading: geometry === gem })
    paints.set(color, material)
  }
  const piece = new T.Mesh(geometry, material)
  piece.position.set(x, y, z)
  piece.castShadow = piece.receiveShadow = true
  parent.add(piece)
  return piece
}

export function oval(
  parent: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
  faceted = false,
) {
  const mesh = part(parent, faceted ? gem : sphere, color, x, y, z)
  mesh.scale.set(rx, ry, rz)
  return mesh
}
