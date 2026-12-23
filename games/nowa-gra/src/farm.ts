import * as T from 'three'
import { oval, part } from './models.ts'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const cube = new RoundedBoxGeometry(1, 1, 1, 1, 0.08)
export const wood = 0x99492a,
  cream = 0xffefbb,
  leaf = 0x459e45
export function box(
  parent: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const mesh = part(parent, cube, c, x, y, z)
  mesh.scale.set(w, h, d)
  return mesh
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
function stall(scene: T.Object3D, x: number, color: number) {
  const g = group(scene, x, 0, -5.65)
  box(g, cream, 0, 0.98, -0.73, 3.55, 2, 0.22)
  for (const i of [-1, 1]) {
    box(g, wood, i * 1.6, 1, 0.53, 0.17, 2, 0.17)
    box(g, wood, i * 1.6, 1, -0.72, 0.17, 2, 0.17)
  }
  for (let i = -4; i <= 4; i++) {
    const c = i % 2 ? cream : color
    box(g, c, i * 0.44, 2.13, 0, 0.45, 0.16, 2.34).rotation.x = 0.26
    oval(g, c, i * 0.44, 1.79, 1.1, 0.222, 0.23, 0.1)
    box(g, i % 2 ? 0xd1763e : 0xe98e49, i * 0.36, 0.38, 0.55, 0.36, 0.76, 0.35)
  }
  box(g, wood, 0, 0.8, 0.54, 3.5, 0.15, 0.85)
  for (let i = -2; i <= 2; i++) {
    if (x < 0) {
      oval(g, i === 2 ? 0xff672e : 0xd89652, i * 0.49, 1, 0.56, 0.27, 0.21, 0.23, true)
    } else {
      box(g, wood, i * 0.52, 1.19, 0.47, 0.07, 0.72, 0.07).rotation.z = -0.25
      box(g, 0x93d4e4, i * 0.52 + 0.1, 1.54, 0.47, 0.3, 0.2, 0.11)
    }
  }
}
export function meadow(scene: T.Scene) {
  const backdrop = group(scene)
  const grass = box(scene, 0x94cb55, 0, -0.22, 33, 90, 0.42, 114)
  const market = group(scene)
  box(market, 0xedc171, 0, 0, -5.15, 12, 0.04, 1.95)
  stall(market, -2.85, 0xf34a3b)
  stall(market, 2.85, 0x129aa3)
  scene.background = new T.Color(0x82dafa)
  for (let i = -5; i <= 5; i++) {
    oval(backdrop, i % 2 ? 0x75bca0 : 0x539d89, i * 3, -0.24, -9, 4, 1.3 + Math.sin(i * 2) * 0.6, 2, true)
    if (i % 2)
      for (let k = -1; k <= 1; k++)
        oval(
          backdrop,
          0xfffcf2,
          i * 3 + k * 0.68,
          2.4 + 0.42 * Math.cos(i) - 0.23 * Math.abs(k),
          -11,
          1,
          0.54,
          0.67,
        )
  }
  const sides = [-1, 1].map((s) => {
    const edge = group(scene)
    const fence = group(edge)
    for (const z of [-5, -2, 1, 4, 5]) {
      box(fence, wood, s * 5.45, 0.38, z, 0.18, 0.8, 0.18)
      if (z === -2 || z === 4 || z === 5)
        box(fence, 0xe89c58, s * 5.45, 0.45, z === 5 ? 4.5 : z - 1.5, 0.13, 0.2, z === 5 ? 1 : 3)
    }
    for (let i = 0; i < 6; i++) {
      if (i === 3 || i === 4) continue
      const x = s * (6.85 + Math.sin(i) * 0.45)
      const z = i * 2.7 - 7
      box(edge, wood, x, 0.73, z, 0.42, 1.55, 0.42)
      oval(edge, i % 2 ? leaf : 0x62b93e, x, 1.9, z, 1.22, 1.5, 1.13, true)
      oval(edge, 0xa0d739, x + 0.43, 2.48, z + 0.26, 0.85, 0.85, 0.85, true)
      for (let k = -1; k <= 1; k++)
        oval(edge, 0xfa5133, x + k * 0.54, 1.95 + k * 0.25, z + 1, 0.15, 0.16, 0.15)
    }
    const flowers = group(edge)
    for (let i = 0; i < 33; i++) {
      const x = s * (i < 20 ? 5.65 + 0.65 * Math.sin(i * 37) ** 2 : Math.abs(5 * Math.sin(i)))
      if (i < 14) continue
      const z = i < 20 ? i * 0.27 - 0.8 : 5.6 + Math.sin(i * 9) * 0.45
      oval(flowers, leaf, x, 0.07, z, 0.14, 0.15, 0.13, true)
      oval(flowers, i % 2 ? cream : 0xffaa24, x, 0.21, z, 0.11, 0.08, 0.11)
    }
    return { edge, fence, flowers }
  })
  const shrubs = Array.from({ length: 72 }, (_, i) => {
    const bush = group(scene)
    oval(bush, i % 2 ? leaf : 0x62b93e, 0, 0.1, 0, 0.43, 0.28, 0.4, true)
    oval(bush, 0xa0d739, 0.2, 0.17, 0.1, 0.26, 0.23, 0.22, true)
    oval(bush, i % 3 ? cream : 0xffaa24, -0.08, 0.38, 0, 0.11, 0.08, 0.11)
    return bush
  })
  return (offset: number, x: number, z: number) => {
    market.position.z = -offset
    backdrop.position.set(x, 0, Math.min(z, -offset))
    grass.position.set(Math.round(x / 2) * 2, -0.22, z + 33)
    shrubs.forEach((b, i) => {
      const px = (i % 9) * 4 + Math.sin(i * 12) * 1.3
      const pz = Math.floor(i / 9) * 5 + Math.cos(i * 13) * 2
      const bx = px + 36 * Math.round((x - px) / 36)
      const bz = pz + 40 * Math.round((z - pz) / 40)
      b.position.set(bx, 0, bz)
      b.visible = bz > z - 8 && (Math.abs(bx) > 6 + offset || Math.abs(bz) > 7 + offset)
    })
    sides.forEach(({ edge, fence, flowers }, i) => {
      flowers.position.z = offset + 0.3
      edge.position.x = i ? offset : -offset
      fence.scale.z = (5.3 + offset) / 5
    })
  }
}
const ink = 0x40243a
export function actor(scene: T.Scene, color: number, farmer = false, helper = false) {
  const body = group(scene)
  const skin = farmer ? 0xffb277 : color
  oval(body, color, 0, 0.51, 0, 0.38, 0.37, 0.31)
  oval(body, skin, 0, 0.99, 0, 0.46, 0.43, 0.42)
  const feet = []
  for (const s of [-1, 1]) {
    feet.push(oval(body, ink, s * 0.18, 0.14, 0.06, 0.153, 0.14, 0.21))
    oval(body, ink, s * 0.17, 1, 0.394, 0.052, 0.082, 0.04)
    oval(body, 0xffffff, s * 0.17 - 0.01, 1.03, 0.43, 0.018, 0.02, 0.014)
    oval(body, 0xf67c69, s * 0.29, 0.92, 0.316, 0.065, 0.037, 0.035)
    oval(body, skin, s * 0.378, 0.57, 0.11, 0.115, 0.158, 0.14)
    if (farmer) box(body, 0xffd441, s * 0.17, 0.65, 0.26, 0.085, 0.29, 0.07)
    else oval(body, color, s * 0.26, 1.37, 0, 0.13, 0.32, 0.115).rotation.z = -s * 0.32
  }
  oval(body, ink, 0, 0.87, 0.408, 0.06, 0.028, 0.021)
  const tool = group(body, 0.46, 0.57, 0.17)
  if (farmer) {
    oval(body, wood, 0, 1.21, -0.055, 0.49, 0.33, 0.46)
    oval(body, 0xffbd36, 0, 1.34, 0, 0.68, 0.085, 0.63)
    oval(body, 0xffcf53, 0, 1.45, 0, 0.43, 0.28, 0.43)
    oval(body, 0xdd4b2f, 0, 1.42, 0, 0.45, 0.085, 0.45)
    if (helper) {
      box(body, wood, 0, 0.62, -0.34, 0.59, 0.56, 0.27)
      box(body, cream, 0, 0.8, -0.4, 0.62, 0.14, 0.27)
      oval(body, color, 0, 1.46, 0, 0.47, 0.12, 0.47)
      oval(body, leaf, 0.1, 1.82, 0, 0.105, 0.23, 0.08).rotation.z = -0.65
      oval(body, leaf, -0.1, 1.82, 0, 0.105, 0.23, 0.08).rotation.z = 0.65
      oval(tool, 0xd89652, -0.1, 0, 0.19, 0.15, 0.13, 0.12, true)
    } else box(tool, wood, 0, 0.14, 0, 0.068, 0.92, 0.068)
  }
  return { body, feet, tool }
}
