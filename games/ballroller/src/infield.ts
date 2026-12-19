import * as T from 'three'
import { TILE } from './materials.ts'
const foliage = new T.MeshStandardMaterial({ name: 'Turf', flatShading: true })
const petals = new T.MeshStandardMaterial({ name: 'Petal', flatShading: true })
export function infield(centers: [number, number][]) {
  const n = centers.length * 16
  const leaves = new T.InstancedMesh(new T.ConeGeometry(0.084, 1, 5), foliage, n * 3)
  const flowers = new T.InstancedMesh(new T.DodecahedronGeometry(0.12), petals, Math.ceil(n / 4))
  const pose = new T.Object3D()
  const matrix = new T.Matrix4()
  for (let i = 0; i < n; i++) {
    const [cx, cz] = centers[Math.floor(i / 16)]
    const x = cx + TILE * (((i % 4) + 0.5 + 0.28 * Math.sin(i * 37)) / 4 - 0.5)
    const z = cz + TILE * (((Math.floor(i / 4) % 4) + 0.5 + 0.28 * Math.cos(i * 13)) / 4 - 0.5)
    const h = 0.31 + 0.12 * Math.sin(i * 44)
    for (let j = 0; j < 3; j++) {
      pose.rotation.set(0, i * 1.5, (j - 1) * 0.52)
      pose.scale.y = h * (j === 1 ? 1 : 0.8)
      pose.position.set(x, -1, z)
      pose.translateY(pose.scale.y * 0.5)
      pose.updateMatrix()
      leaves.setMatrixAt(3 * i + j, pose.matrix)
      leaves.setColorAt(3 * i + j, new T.Color([0x54a871, 0x9acf67, 0x367c66][j]))
    }
    if ((i * 7) % 16 < 4) {
      const idx = Math.floor(i / 16) * 4 + ((i * 7) % 16)
      flowers.setMatrixAt(idx, matrix.makeScale(1, 0.66, 1).setPosition(x, h - 1, z))
      flowers.setColorAt(idx, new T.Color([0xffdb71, 0xfffae1, 0xfea6a2][i % 3]))
    }
  }
  const group = new T.Group()
  group.add(leaves, flowers)
  return group
}
