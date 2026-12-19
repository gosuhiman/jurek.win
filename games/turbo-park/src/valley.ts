import * as T from 'three'
import { scene } from './scene.ts'
import { center, routeEnd } from './route.ts'
import { roadside } from './roadside.ts'

const bands = [-160, -88, -57, -36, -26, -18, -13, -10, -8, -7, 7, 8, 10, 13, 18, 26, 36, 57, 88, 160]
function height(r: number, z: number) {
  const dist = Math.abs(r)
  if (dist <= 10) return -0.095
  const roll = 0.53 + 0.21 * Math.sin(z * 0.12 + r) + 0.26 * Math.sin(z * 0.073 + r * 0.14)
  return -0.1 + (dist - 10) * 0.22 * roll
}

// Shared cross sections keep both shoulders joined to the curved asphalt.
function terrain() {
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [],
    colors: number[] = []
  const tint = new T.Color()
  const width = bands.length
  for (let s = -40; s <= routeEnd + 40; s += 2) {
    const x = center(s)
    for (const r of bands) {
      const h = height(r, s)
      const i = positions.length / 3
      positions.push(x + r, h, -s)
      uv.push((x + r) / 9, -s / 9)
      tint.set(Math.abs(r) < 11 ? 0x783953 : Math.abs(r) < 19 ? 0xd36952 : 0xb54b58)
      tint.multiplyScalar(0.88 + 0.12 * Math.sin(s * 0.42 + r))
      colors.push(tint.r, tint.g, tint.b)
      if (i >= width && i % width !== 0) indices.push(i - width - 1, i - width, i - 1, i - 1, i - width, i)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const ground = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ name: 'Stone', vertexColors: true, flatShading: true }),
  )
  ground.receiveShadow = true
  scene.add(ground)
}
terrain()
roadside(scene)
