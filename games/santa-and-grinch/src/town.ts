import * as T from 'three'
import { group, part, white, cube, cone, gold } from './scene.ts'

const town = group(0, 0, 0)

const houses: T.Group[] = [],
  deliveries: { gift: T.Group; start: T.Vector3; house: T.Group; t: number }[] = []
part(town, 0xc0e5ff, 0, -0.17, 0, 260, 0.3, 260)
for (let i = -5; i <= 5; i++) {
  part(town, 0x6799d1, i * 20, 0, 0, 10, 0.04, 210)
  part(town, 0x6799d1, 0, 0.002, i * 20, 210, 0.04, 10)
}
const batches = new Map<T.BufferGeometry, [T.Matrix4, number][]>()
function staticPart(
  geo: T.BufferGeometry,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  if (!batches.has(geo)) batches.set(geo, [])
  batches.get(geo)!.push([new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z), color])
}
for (let i = -5; i < 5; i++)
  for (let j = -5; j < 5; j++) {
    const x = i * 20 + 10,
      z = j * 20 + 10
    const sx = (i + j) % 2 ? 1 : -1
    const sz = i % 2 ? 1 : -1
    const house = group(x + sx * 2.85, 0, z + sz * 2.85)
    town.add(house)
    part(house, 0xe61737, 0, 1.55, 0, 3.8, 3.1, 3.8, cube, true)
    part(house, 0xff3454, 0, 3.65, 0, 5.9, 2, 5.9, cone, true)
    part(house, gold, 0, 1.65, 0, 3.84, 0.72, 3.84, cube, true)
    houses.push(house)
    const h = 3 + Math.random() * 9
    staticPart(
      cube,
      [0x485287, 0x415c90, 0x366777, 0x80609a][(i + j + 10) % 4],
      x - sx * 2,
      h / 2,
      z,
      5,
      h,
      9,
    )
    staticPart(cube, white, x - sx * 2, h, z, 5.3, 0.4, 9.3)
    for (let y = 1; y < h - 0.4; y += 2) staticPart(cube, 0xffd379, x - sx * 2, y, z, 5.06, 0.53, 9.06)
    staticPart(cone, 0x147865, x + sx * 2.6, 2.4, z - sz * 2.6, 4, 4.8, 4)
    staticPart(cone, white, x + sx * 2.6, 3.4, z - sz * 2.6, 3.1, 3.8, 3.1)
    for (const a of [-3, 0, 3]) {
      staticPart(cube, white, x + a, 0.035, z - 10, 1.7, 0.02, 0.15)
      staticPart(cube, white, x - 10, 0.035, z + a, 0.15, 0.02, 1.7)
    }
  }
for (const [geo, list] of batches) {
  const mesh = new T.InstancedMesh(geo, paintedCity(), list.length)
  list.forEach(([matrix, color], i) => {
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, new T.Color(color))
  })
  town.add(mesh)
}
function paintedCity() {
  return new T.MeshStandardMaterial()
}
export { houses, town, deliveries }
