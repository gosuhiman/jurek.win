import * as T from 'three'
import { box, group } from './art.ts'
import { oval, part } from './models.ts'
import type { Round } from './game.ts'

const white = 0xe5f1fc,
  steel = 0x455375,
  cyan = 0x00eeff,
  black = 0x182743
export function robot(parent: T.Object3D, rival = false) {
  const root = group(parent, 0, 0)
  const light = rival ? 0xff4251 : cyan
  const armor = rival ? 0xef3652 : 0x147dcc
  for (const s of [-1, 1]) {
    box(root, steel, s * 0.16, 0.16, 0, 0.24, 0.31, 0.32)
    box(root, white, s * 0.16, 0.08, 0.08, 0.27, 0.15, 0.36)
    oval(root, steel, s * 0.37, 0.55, 0, 0.13, 0.14, 0.14, true)
    box(root, armor, s * 0.4, 0.39, 0.03, 0.18, 0.26, 0.23)
    box(root, armor, s * 0.43, 1, 0, 0.12, 0.33, 0.23)
  }
  box(root, white, 0, 0.53, 0, 0.59, 0.53, 0.44)
  box(root, armor, 0, 0.49, 0.23, 0.49, 0.28, 0.05)
  const head = box(root, white, 0, 1.05, 0, 0.8, 0.55, 0.61)
  head.rotation.x = -0.1
  box(root, black, 0, 1.05, 0.26, 0.71, 0.37, 0.19)
  for (const s of [-1, 1])
    box(root, light, s * 0.15, 1.05, 0.37, 0.08, 0.17, 0.025).material.emissive.setHex(light)
  box(root, steel, 0.24, 1.46, 0, 0.04, 0.32, 0.04)
  oval(root, light, 0.24, 1.64, 0, 0.085, 0.085, 0.085)
  const spear = group(root, 0.44, 0)
  box(spear, steel, 0, 0.51, 0, 0.064, 1.66, 0.064)
  part(spear, new T.OctahedronGeometry(0.15), light, 0, -0.25, 0).scale.y = 2
  const log = box(root, 0x939eaf, 0, 0.6, 0.38, 0.84, 0.27, 0.37)
  return { root, spear, log }
}
export function tower(parent: T.Object3D, rival = false) {
  const root = group(parent, 0, 0)
  const accent = rival ? 0xff4b63 : cyan
  box(root, black, 0, 0.15, 0, 1.77, 0.3, 1.48)
  box(root, white, 0, 0.87, 0, 1.54, 1.42, 1.27)
  for (const y of [0.72, 1.23]) {
    box(root, black, 0, y, 0, 1.59, 0.32, 1.31)
    for (const s of [-1, 1]) box(root, accent, s * 0.53, y, 0.67, 0.36, 0.15, 0.045)
  }
  box(root, steel, 0, 1.65, 0, 1.76, 0.18, 1.44)
  box(root, 0x2773aa, 0, 1.76, 0, 1.46, 0.06, 1.08)
  for (let i = -2; i <= 2; i++) box(root, white, i * 0.33, 1.8, 0, 0.02, 0.025, 1.08)
  box(root, black, 0, 0.54, 0.69, 0.62, 1, 0.16)
  const window = box(root, accent, 0, 0.65, 0.79, 0.38, 0.19, 0.04)
  window.material.emissive.setHex(accent)
  return { root, window }
}
export function concrete(parent: T.Object3D, x: number, z: number) {
  const g = group(parent, x, z)
  const h = 0.55 + 0.3 * Math.cos(23 * x + z)
  box(g, steel, 0, 0.09, 0, 1.08, 0.18, 1.08)
  box(g, 0x939eaf, 0, 0.18 + h / 2, 0, 0.95, h, 0.95)
  box(g, 0xffb521, 0, 0.19 + h, 0, 0.19, 0.035, 0.94)
  return g
}
export function blastView(scene: T.Scene) {
  const markers = Array.from({ length: 3 }, () => {
    const root = group(scene, 0, 0)
    const ring = part(root, new T.TorusGeometry(1, 0.055, 6, 40), 0xff8a26, 0, 0.18, 0)
    ring.material.emissive.setHex(0xff5115)
    ring.rotation.x = Math.PI / 2
    const cloud = group(root, 0, 0)
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4
      oval(
        cloud,
        i < 4 ? 0xffb521 : 0xd85435,
        0.66 * Math.cos(a),
        0.62 + i * 0.17,
        0.66 * Math.sin(a),
        0.64,
        0.72,
        0.64,
        true,
      )
    }
    return { root, ring, cloud }
  })
  return (round: Round, reduced: boolean) => {
    const b = round.blast
    markers.forEach(({ root, ring, cloud }, i) => {
      root.visible = !!b
      if (!b) return
      const id = b.ids[i]
      const spot = b.enemy
        ? { x: -1 - 2.2 * (1 + (id % 4)), z: -11 - Math.floor(id / 4) * 2.2 }
        : round.player.plots[id]
      root.position.set(spot.x, 0, spot.z)
      ring.scale.setScalar(reduced ? 1.2 : 1.2 + 0.16 * Math.sin(b.age * 9))
      cloud.visible = b.age >= 2
      cloud.scale.setScalar(reduced ? 0.65 : Math.max(0.01, Math.sin(((b.age - 2) * Math.PI) / 2)))
    })
  }
}
