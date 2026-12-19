import * as T from 'three'
import { oval, part } from './models.ts'
import { fox } from './fox.ts'

function fir(parent: T.Object3D, x: number, height: number) {
  const tree = new T.Group()
  tree.position.set(x, -0.95, -0.55)
  tree.scale.setScalar(height)
  tree.rotation.z = -x * 0.052
  parent.add(tree)
  part(tree, new T.CylinderGeometry(0.062, 0.095, 0.38, 8), 0x6f3844, 0, 0.17, 0)
  for (let i = 0; i < 3; i++) {
    const radius = 0.32 - 0.062 * i
    const y = 0.43 + 0.19 * i
    part(tree, new T.ConeGeometry(radius, 0.54, 9), [0x095967, 0x118673, 0x34ae83][i], 0, y, 0)
  }
}

function flowers(parent: T.Object3D) {
  for (let i = 0; i < 8; i++) {
    const x = (i % 2 ? 1 : -1) * (0.78 + 0.18 * (i % 4) + 0.065 * i)
    const z = 0.42 + Math.sin(i * 12) * 0.29
    const y = -0.82 + 0.14 * Math.sin(i * 4)
    for (const side of [-1, 1]) {
      oval(parent, 0x40b872, x + 0.06 * side, -0.9, z, 0.066, 0.175, 0.057, true).rotation.z = -side * 0.64
    }
    part(parent, new T.CylinderGeometry(0.012, 0.017, 0.35, 5), 0x36855b, x, y - 0.18, z)
    oval(parent, i % 3 ? 0xffbe3c : 0xff6a86, x, y, z, 0.092, 0.088, 0.085, true)
  }
}

export function island() {
  const land = new T.Group()
  const { body, head, tail } = fox()
  land.add(body)
  const cliff = part(land, new T.CylinderGeometry(2.07, 1.14, 1.45, 16), 0x533961, 0, -1.79, 0)
  cliff.scale.z = 0.64
  const moss = part(land, new T.CylinderGeometry(2, 2.1, 0.24, 16), 0x64bf68, 0, -1.047, 0)
  moss.scale.z = 0.64
  for (let i = 0; i < 13; i++) {
    const a = (Math.PI * i) / 12
    oval(
      land,
      i % 3 ? 0x359d70 : 0x70c751,
      2 * Math.cos(a),
      -1.144,
      1.3 * Math.sin(a),
      0.33,
      0.16 + 0.15 * Math.sin(i * 8) ** 2,
      0.19,
      true,
    )
    oval(
      land,
      0x583d6c,
      1.65 * Math.cos(a),
      -1.75,
      1.05 * Math.sin(a),
      0.37,
      0.46 + 0.33 * Math.sin(i * 3.4) ** 2,
      0.34,
      true,
    )
  }
  fir(land, -1.55, 1.78)
  fir(land, -1.08, 1.12)
  fir(land, 1.62, 1.27)
  flowers(land)
  return { land, body, head, tail }
}
