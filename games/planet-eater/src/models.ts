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
    add(group, geo, new T.MeshStandardMaterial({ color: colors[0], flatShading: true }))
  } else {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 256
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#' + colors[type].toString(16).padStart(6, '0')
    ctx.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 3 ? '#ffffff24' : '#49112326'
      if ([3, 5, 6, 7, 8].includes(type)) ctx.fillRect(0, random(0, 256), 512, random(1, 10))
      else if (type !== 9) {
        if (type === 4) ctx.fillStyle = i % 5 ? '#5eef81' : '#ffffff99'
        if (type === 10) ctx.fillStyle = i % 2 ? '#fff16c88' : '#ff620688'
        ctx.beginPath()
        ctx.arc(random(0, 512), random(0, 256), random(2, type === 4 ? 17 : 11), 0, tau)
        ctx.fill()
      }
    }
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    add(
      group,
      new T.SphereGeometry(1, 48, 32),
      type >= 9 ? new T.MeshBasicMaterial({ map }) : new T.MeshStandardMaterial({ map }),
    )
    if (type === 7 || type === 9) {
      const disk = ring(group, 1.08, 0.42, type === 7 ? 0xffdb94 : 0xff7928, 0.91)
      disk.rotation.x = 1.24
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
    add(ship, new T.BoxGeometry(0.74, 1, 0.6), painted(0xffcb43))
    for (const side of [-1, 1]) {
      add(ship, new T.BoxGeometry(0.74, 0.84, 0.16), solid(0x56baff), side * 0.78)
      for (const y of [-0.23, 0, 0.23])
        add(ship, new T.BoxGeometry(0.7, 0.19, 0.1), solid(0x4334ac), side * 0.78, y, 0.08)
    }
  } else if (kind === 'ufo') {
    add(ship, new T.SphereGeometry(0.64, 16, 12), painted(0x71ffe4), 0, 0.19)
    add(ship, new T.SphereGeometry(1, 20, 10), painted(0xc069ff)).scale.y = 0.38
    for (const x of [-0.6, 0, 0.6]) add(ship, new T.SphereGeometry(0.12, 8, 6), solid(0xffef64), x, 0, 0.95)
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
