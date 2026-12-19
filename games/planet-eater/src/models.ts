import { planet } from './surfaces.ts'
import * as T from 'three'
import { scene } from './scene.ts'

const names = [
  'Meteoryt',
  'Merkury',
  'Mars',
  'Wenus',
  'Ziemia',
  'Neptun',
  'Uran',
  'Saturn',
  'Jowisz',
  'Czarna dziura',
  'Słońce',
  'Galaktyka',
]
const colors = [
  0x997976, 0xc0a599, 0xf25b32, 0xffbe56, 0x1689fd, 0x475cff, 0x56ddd9, 0xfaca86, 0xe68c62, 0x03010d,
  0xffb414,
]
const random = (a: number, b: number) => a + Math.random() * (b - a)
const tau = Math.PI * 2
const solid = (color: number) => new T.MeshBasicMaterial({ color })
const painted = (color: number) => new T.MeshStandardMaterial({ color })
function add<M extends T.Material>(parent: T.Object3D, geo: T.BufferGeometry, mat: M, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geo, mat)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
function ring(parent: T.Object3D, r: number, w: number, color: number, opacity = 1) {
  const mat = solid(color)
  mat.transparent = true
  mat.opacity = opacity
  mat.side = T.DoubleSide
  mat.depthWrite = false
  return add(parent, new T.RingGeometry(r, r + w, 96), mat)
}
function cloud(count: number, point: (i: number) => number[], size: number) {
  const geometry = new T.BufferGeometry()
  const pos = [],
    rgb = []
  for (let i = 0; i < count; i++) {
    const [x, y, z, c] = point(i)
    pos.push(x, y, z)
    rgb.push(...new T.Color(c).toArray())
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  return new T.Points(
    geometry,
    new T.PointsMaterial({
      vertexColors: true,
      size,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
}
const stars = cloud(
  4600,
  (i) => [random(-50, 50), random(-50, 50), -15, [0x5264ac, 0xacc7ff, 0xffffff, 0x696ab3][i % 4]],
  1.8,
)
scene.add(stars)
function makeModel(type: number) {
  const group = new T.Group()
  if (type === -1) {
    add(group, new T.SphereGeometry(0.45, 16, 16), painted(0xffffff)).scale.y = 1.86
    add(group, new T.ConeGeometry(0.42, 0.56, 24), painted(0xff3458), 0, 0.65)
    add(group, new T.TorusGeometry(0.25, 0.047, 8, 20), painted(0xffbe29), 0, 0.08, 0.428)
    add(group, new T.SphereGeometry(0.062, 8, 6), solid(0xf8ffff), -0.08, 0.15, 0.59)
    add(group, new T.CylinderGeometry(0.28, 0.34, 0.19, 12), painted(0x485575), 0, -0.685)
    add(group, new T.SphereGeometry(0.24, 16, 12), solid(0x2884cc), 0, 0.08, 0.37)
    for (const side of [-1, 1])
      add(group, new T.ConeGeometry(0.22, 0.62, 8), painted(0xff3458), side * 0.4, -0.44)
    add(group, new T.ConeGeometry(0.24, 0.62, 10), solid(0xffbc36), 0, -0.96).rotation.z = Math.PI
  } else if (type === 11) {
    group.add(
      cloud(
        12000,
        (i) => {
          const r = Math.random() ** 1.5
          const a = ((i % 4) * tau) / 4 + r * 6 + random(-0.36, 0.36)
          return [
            r * Math.cos(a),
            r * Math.sin(a) * 0.75,
            random(-0.05, 0.05),
            r < 0.2 ? 0xffdc91 : i % 2 ? 0x8e84ff : 0x72efff,
          ]
        },
        3,
      ),
    )
  } else if (type === 0) {
    const geo = new T.IcosahedronGeometry(1, 2)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const v = new T.Vector3().fromBufferAttribute(p, i)
      v.multiplyScalar(0.94 + 0.1 * Math.sin(v.x * 8 + v.y * 5) * Math.cos(v.z * 7))
      p.setXYZ(i, v.x, v.y, v.z)
    }
    geo.computeVertexNormals()
    for (const [x, y, z, r] of [
      [-0.36, 0.36, 0.83, 0.21],
      [0.38, -0.2, 0.88, 0.14],
      [0.16, 0.52, 0.79, 0.095],
    ]) {
      const crater = add(group, new T.TorusGeometry(r, 0.044, 6, 10), painted(0x745456), x, y, z)
      crater.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), crater.position.clone().normalize())
    }
    add(group, geo, new T.MeshStandardMaterial({ color: colors[0], flatShading: true }))
  } else {
    add(group, new T.SphereGeometry(1, 48, 32), planet(type, colors[type]))
    if (type === 7 || type === 9) {
      const disk = ring(group, 1.08, 0.42, type === 7 ? 0xffdb94 : 0xff7928, 0.91)
      disk.rotation.x = 1.24
      for (const radius of [1.12, 1.28, 1.42, 1.54])
        ring(group, radius, 0.026, 0xfff6df, 0.87).rotation.x = 1.24
      group.rotation.z = 0.31
    }
    if (type >= 9) {
      ring(group, 0.99, 0.055, 0xffefad)
      for (let i = 0; i < 12; i++) ring(group, 1.04 + i * 0.033, 0.035, 0xff831c, 0.48 - i * 0.039)
    }
  }
  return group
}
const models: Record<number, T.Group> = {}
for (let i = -1; i <= 11; i++) models[i] = makeModel(i)
function spacecraft(kind: string) {
  const ship = new T.Group()
  if (kind === 'satellite') {
    add(ship, new T.CylinderGeometry(0.07, 0.1, 0.38, 8), painted(0xe4ebfc), 0, 0.64)
    add(ship, new T.CylinderGeometry(0.45, 0.09, 0.22, 16), painted(0xe2edff), 0, 0.74)
    add(ship, new T.SphereGeometry(0.09, 10, 6), solid(0xff4664), 0, 0.95)
    add(ship, new T.BoxGeometry(1.27, 0.13, 0.14), painted(0xb7bed1))
    add(ship, new T.CylinderGeometry(0.18, 0.22, 0.21, 12), painted(0x69718a), 0, -0.55)
    add(ship, new T.BoxGeometry(0.74, 1, 0.6), painted(0xffcb43))
    for (const side of [-1, 1]) {
      add(ship, new T.BoxGeometry(0.74, 0.84, 0.16), solid(0x56baff), side * 0.78)
      for (const y of [-0.23, 0, 0.23])
        add(ship, new T.BoxGeometry(0.7, 0.19, 0.1), solid(0x4334ac), side * 0.78, y, 0.08)
    }
  } else if (kind === 'ufo') {
    add(ship, new T.SphereGeometry(0.64, 16, 12), painted(0x71ffe4), 0, 0.19)
    add(ship, new T.SphereGeometry(1, 20, 10), painted(0xc069ff)).scale.y = 0.38
    add(ship, new T.CylinderGeometry(0.64, 0.73, 0.11, 24), painted(0x362578), 0, 0.29)
    add(ship, new T.CylinderGeometry(1.02, 1.02, 0.15, 28), painted(0x514386))
    for (const x of [-0.84, -0.46, 0, 0.46, 0.84])
      add(ship, new T.SphereGeometry(0.095, 8, 6), solid(0xffef64), x, 0, Math.sqrt(1 - x * x) + 0.028)
  } else {
    add(ship, new T.ConeGeometry(0.54, 1.8, 12), solid(0x46bfff), 0, -0.7).rotation.z = Math.PI
    add(ship, new T.IcosahedronGeometry(0.78, 1), painted(0xbbfaff), 0, 0.25)
  }
  return ship
}
const smallShips = [models[-1], spacecraft('satellite'), spacecraft('ufo')]
const rocks = [models[0], spacecraft('comet')]
const player = new T.Group()
scene.add(player)
const markers = [
  ring(new T.Group(), 1.15, 0.048, 0x58ffbc, 0.83),
  ring(new T.Group(), 1.15, 0.055, 0xff4468, 0.95),
]
const halo = ring(player, 1.17, 0.095, 0xffdc48, 0.98)
halo.material.depthTest = false
halo.renderOrder = 10
export { names, random, tau, models, rocks, smallShips, markers, player, halo, stars }
