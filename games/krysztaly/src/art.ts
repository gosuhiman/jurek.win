import * as T from 'three'
import { oval, part } from './models.ts'
const cube = new T.BoxGeometry()
const cone = new T.ConeGeometry(1, 1, 8)
const brown = 0x84472b
export function box(
  g: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const m = part(g, cube, c, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function group(g: T.Object3D, x: number, z: number) {
  const root = new T.Group()
  root.position.set(x, 0, z)
  g.add(root)
  return root
}
export function house(g: T.Object3D) {
  const root = group(g, 0, 0)
  box(root, 0xffdb94, 0, 0.49, 0, 1.42, 0.98, 1.25)
  box(root, brown, 0, 0.1, 0, 1.52, 0.2, 1.32)
  box(root, brown, 0.23, 0.39, 0.65, 0.43, 0.78, 0.08)
  oval(root, 0xffcd48, 0.34, 0.43, 0.71, 0.05, 0.05, 0.05)
  for (const s of [-1, 1]) {
    box(root, brown, s * 0.67, 0.51, 0.61, 0.12, 1, 0.12)
    box(root, 0xc3432c, 0, 1.25, s * 0.4, 1.85, 0.17, 1.14).rotation.x = s * 0.72
    box(root, 0xff813e, 0, 0.93, s * 0.82, 1.9, 0.13, 0.14)
  }
  box(root, 0xac4934, 0, 1.64, 0, 1.9, 0.16, 0.17)
  box(root, 0x684339, -0.34, 0.59, 0.65, 0.45, 0.46, 0.08)
  const window = box(root, 0xffca39, -0.34, 0.59, 0.7, 0.32, 0.32, 0.03)
  window.material.emissive.setHex(0xff9f22)
  box(root, brown, -0.34, 0.59, 0.73, 0.04, 0.32, 0.03)
  box(root, 0x674035, -0.52, 1.5, -0.32, 0.29, 0.85, 0.29)
  box(root, 0x482e29, -0.52, 1.95, -0.32, 0.38, 0.14, 0.38)
  return { root, window }
}
export function person(g: T.Object3D, rival = false) {
  const root = group(g, 0, 0)
  for (const s of [-1, 1]) box(root, 0x492c27, s * 0.115, 0.13, 0, 0.17, 0.26, 0.23)
  oval(root, rival ? 0xad1833 : 0x166cc7, 0, 0.4, 0, 0.29, 0.31, 0.23)
  oval(root, 0xffbb83, 0, 0.81, 0, 0.32, 0.33, 0.31)
  for (const s of [-1, 1]) {
    oval(root, 0x321f33, s * 0.116, 0.8, 0.29, 0.034, 0.057, 0.032)
    oval(root, 0xffbb83, s * 0.3, 0.43, 0, 0.09, 0.13, 0.1)
  }
  oval(root, rival ? 0x8d1534 : 0xffae24, 0, 1.04, 0, 0.42, 0.09, 0.41)
  oval(root, rival ? 0xff4035 : 0xffca40, 0, 1.13, 0, 0.3, 0.2, 0.3)
  const spear = group(root, 0.33, 0)
  box(spear, brown, 0, 0.6, 0, 0.045, 1.6, 0.045)
  part(spear, cone, 0xcedade, 0, -0.28, 0).scale.set(0.09, -0.25, 0.09)
  const log = box(root, 0xb8723c, 0, 0.5, 0.32, 1.03, 0.22, 0.21)
  return { root, spear, log }
}
export function tree(g: T.Object3D, x: number, z: number, fruit = false) {
  const root = group(g, x, z)
  box(root, brown, 0, 0.47, 0, 0.24, 0.94, 0.24)
  const top = group(root, 0, 0)
  if (fruit) {
    oval(top, 0x69af36, 0, 1.38, 0, 0.93, 0.95, 0.87, true)
    for (let i = 0; i < 7; i++)
      oval(top, 0xf43126, 0.69 * Math.cos(i * 2), 1.1 + i * 0.12, 0.72 * Math.sin(i * 2), 0.15, 0.16, 0.15)
  } else {
    const size = 0.75 + 0.15 * Math.sin(x * 5 + z)
    oval(top, 0x126951, 0, 1.52, 0, size, size, 0.74, true)
    oval(top, 0x179463, -0.36, 1.83, 0.21, 0.6, 0.72, 0.56, true)
    oval(top, 0x52bb59, 0.27, 2.1, 0, 0.62, 0.75, 0.66, true)
  }
  return root
}
export function landscape(scene: T.Scene, modern = false) {
  box(scene, 0x279fd1, 0, -0.39, 0, 90, 0.3, 90)
  for (const edge of [2.4, 4.9]) {
    const x = edge + (edge < 3 ? -20 : 20)
    box(scene, modern ? 0xffad27 : 0xe5b86d, x, -0.3, 0, 40.4, 0.4, 80)
    box(scene, modern ? 0x9ca9bb : 0x90c953, x, -0.1, 0, 40, 0.2, 80)
  }
  const blades = new T.InstancedMesh(cone, new T.MeshStandardMaterial({ color: 0x669e41 }), 550)
  for (let i = 0; i < 550; i++) {
    const x = 14 * Math.sin(i * 782.3)
    blades.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(0.065, 0.19, 0.06)
        .setPosition(x, x > 2.3 && x < 5 ? -2 : 0.06, 10 * Math.sin(i * 82)),
    )
  }
  if (!modern) scene.add(blades)
  else {
    for (const edge of [2.4, 4.9]) {
      const dir = edge < 3 ? -1 : 1
      for (let i = 0; i < 17; i++) box(scene, 0x647586, edge + dir * i * 2, 0.002, 0, 0.026, 0.008, 65)
      for (let i = -16; i <= 16; i++) box(scene, 0x647586, edge + dir * 16, 0.003, i * 2, 32, 0.008, 0.026)
      box(scene, 0xffb521, edge + dir * 0.1, 0.012, 0, 0.17, 0.01, 65)
    }
  }
  for (let i = 0; i < 9; i++)
    oval(scene, 0x788494, 1.45 + Math.sin(i) * 0.45, 0.14, 3 + (i % 3) * 0.23, 0.32, 0.33, 0.28, true)
  const bridge = group(scene, 3.65, 0)
  for (let i = -5; i <= 5; i++) box(bridge, i % 2 ? brown : 0xb8723c, i * 0.3, 0.09, 0, 0.28, 0.18, 1.36)
  for (const s of [-1, 1]) {
    box(bridge, brown, 0, 0.57, s * 0.65, 3.35, 0.1, 0.1)
    for (const k of [-1, 1]) box(bridge, brown, k * 1.38, 0.22, s * 0.65, 0.16, 1, 0.16)
  }
  const fire = group(scene, -2, 2.4)
  for (let i = 0; i < 8; i++)
    oval(fire, 0x777683, 0.45 * Math.sin(i * 0.785), 0.1, 0.45 * Math.cos(i * 0.785), 0.19, 0.15, 0.19, true)
  const flame = part(fire, cone, 0xff6515, 0, 0.55, 0)
  flame.material.emissive.setHex(0xff5400)
  flame.scale.set(0.36, 1, 0.36)
  fire.add(new T.PointLight(0xff7322, 4, 4))
  fire.children.at(-1)?.position.set(0, 0.7, 0)
  return { bridge, fire, flame }
}
