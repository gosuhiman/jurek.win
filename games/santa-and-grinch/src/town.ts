import { ice, siding } from './winter.ts'
import * as T from 'three'
import { group, part, white, cube, cone, gold } from './scene.ts'

const town = group(0, 0, 0)

const houses: T.Group[] = [],
  deliveries: { gift: T.Group; start: T.Vector3; house: T.Group; t: number }[] = []
part(town, 0xc0e5ff, 0, -0.17, 0, 260, 0.3, 260)
for (let i = -5; i <= 5; i++) {
  for (const axis of [0, 1]) {
    const street = new T.Mesh(cube, ice)
    street.scale.set(axis ? 210 : 10, 0.04, axis ? 10 : 210)
    street.position.set(axis ? 0 : i * 20, axis * 0.002, axis ? i * 20 : 0)
    town.add(street)
  }
}
const batches = new Map<string, { geo: T.BufferGeometry; finish: string; list: [T.Matrix4, number][] }>()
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
  const finish =
    color === white
      ? 'Snow'
      : color === 0x147865
        ? 'Needles'
        : color === gold || color === 0xffcb43 || color === 0xffd379
          ? 'Glass'
          : 'SnowBrick'
  const key = geo.uuid + finish
  if (!batches.has(key)) batches.set(key, { geo, finish, list: [] })
  batches.get(key)!.list.push([new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z), color])
}
for (let i = -5; i < 5; i++)
  for (let j = -5; j < 5; j++) {
    const x = i * 20 + 10,
      z = j * 20 + 10
    const sx = (i + j) % 2 ? 1 : -1
    const sz = i % 2 ? 1 : -1
    const house = group(x + sx * 2.85, 0, z + sz * 2.85)
    town.add(house)
    part(house, 0xe61737, 0, 1.55, 0, 3.8, 3.1, 3.8, cube, true).material.map = siding
    part(house, 0xff3454, 0, 3.65, 0, 5.9, 2, 5.9, cone, true)
    const hx = house.position.x,
      hz = house.position.z
    staticPart(cone, white, hx, 4.12, hz, 4.14, 1.42, 4.14)
    staticPart(cube, 0x843556, hx + 1, 4.1, hz, 0.56, 1.5, 0.56)
    staticPart(cube, white, hx + 1, 4.87, hz, 0.74, 0.22, 0.74)
    staticPart(cube, 0x572539, hx, 0.87, hz + 1.92, 0.94, 1.74, 0.12)
    staticPart(cube, gold, hx + 0.27, 0.83, hz + 2, 0.13, 0.13, 0.1)
    for (const side of [-1, 1]) {
      staticPart(cube, 0x71304b, hx + side * 1.17, 1.71, hz, 0.99, 1.26, 3.83)
      staticPart(cube, 0xffcb43, hx + side * 1.17, 1.71, hz, 0.8, 1.03, 3.87)
      staticPart(cube, white, hx + side * 1.17, 1.71, hz, 0.07, 1.06, 3.9)
      staticPart(cube, white, hx + side * 1.17, 1.71, hz, 0.8, 0.07, 3.9)
      staticPart(cube, gold, hx, 1.71, hz + side * 0.96, 3.84, 1, 0.75)
    }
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
for (const { geo, finish, list } of batches.values()) {
  const mesh = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ name: finish }), list.length)
  list.forEach(([matrix, color], i) => {
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, new T.Color(color))
  })
  town.add(mesh)
}
export { houses, town, deliveries }
