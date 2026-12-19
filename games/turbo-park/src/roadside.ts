import * as T from 'three'
import { center, routeEnd } from './route.ts'
import { palm, mesa } from './silhouettes.ts'
const glow = new T.MeshBasicMaterial({ name: 'Spectre' })
const paint = new T.MeshStandardMaterial({ name: 'Metal', flatShading: true })
const earth = new T.MeshStandardMaterial({ name: 'Stone', flatShading: true, vertexColors: true })
const leaves = new T.MeshStandardMaterial({
  name: 'Needles',
  side: T.DoubleSide,
  flatShading: true,
  vertexColors: true,
})
const box = new T.BoxGeometry()
const rock = new T.DodecahedronGeometry(0.5)
const boulder = new T.MeshStandardMaterial({ name: 'Stone', flatShading: true })
const shaft = new T.CylinderGeometry(0.34, 0.5, 1, 8)
const palms = palm()
const buttes = mesa()
const pool = new T.CircleGeometry(0.5, 12).rotateX(-Math.PI / 2)
const shade = new T.MeshBasicMaterial({ transparent: true, opacity: 0.38, depthWrite: false })
const base = new T.Object3D()
type Batch = { geometry: T.BufferGeometry; material: T.Material; poses: T.Matrix4[]; tints: T.Color[] }
function section(scene: T.Scene, from: number) {
  const batches = new Map<string, Batch>()
  function place(
    geometry: T.BufferGeometry,
    material: T.Material,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
  ) {
    const key = geometry.uuid + material.uuid
    if (!batches.has(key)) batches.set(key, { geometry, material, poses: [], tints: [] })
    const batch = batches.get(key)!
    base.position.set(x, y, z)
    base.rotation.y = angle
    base.scale.set(w, h, d)
    base.updateMatrix()
    batch.poses.push(base.matrix.clone())
    batch.tints.push(new T.Color(color))
  }
  for (let s = from; s < from + 72; s += 6) {
    for (const side of [-1, 1]) {
      const x = center(s),
        i = s / 6
      const noise = (n: number) => {
        const a = Math.sin(i * 21.43 + side * 2.7 + n * 23.63) * 1732
        return a - Math.floor(a)
      }
      const lamp = x + side * 8.15
      if (i % 2 === 0) {
        place(shaft, paint, 0x211c44, lamp, 0.74, -s, 0.29, 1.65, 0.29)
        place(box, paint, 0x443355, lamp, 0.14, -s, 0.44, 0.44, 0.44)
        place(box, glow, 0x45fff2, lamp, 1.65, -s, 0.21, 0.6, 0.21)
        place(box, glow, 0xffdb9c, lamp, 0.43, -s, 0.31, 0.09, 0.31)
        place(pool, shade, 0x381332, lamp, -0.074, -s, 1.27, 1, 0.65)
      }
      const px = x + side * (12 + noise(4) * 3)
      if (noise(3) > 0.66) {
        const size = 0.7 + noise(7) * 0.66
        place(palms, leaves, 0xffffff, px, -0.2, -s, size, size, size, noise(6) * 6)
      }
      for (let k = 0; k < 4; k++) {
        const r = 0.34 + noise(11 + k) * 1.03
        const rz = -s + noise(7 + k) * 5,
          rx = center(-rz) + side * (9.15 + noise(15 + k) * 2.1)
        place(
          rock,
          boulder,
          k % 2 ? 0x813855 : 0xb75450,
          rx,
          0.03,
          rz,
          r * 1.35,
          r * 0.85,
          r,
          noise(41 + k) * 6,
        )
        place(pool, shade, 0x310f40, rx, -0.07, rz, r * 1.74, 1, r * 1.3)
      }
      if (i % 3 === 0) {
        const w = 9 + noise(0) * 7
        place(
          buttes,
          earth,
          0xffffff,
          x + side * (33 + noise(2) * 13),
          -1,
          -s,
          w,
          5 + noise(5) * 17,
          w * 0.82,
          noise(9) * 6,
        )
        place(buttes, earth, 0xcf89cd, x + side * 70, -1, -s, 24, 17 + noise(12) * 25, 22, noise(10) * 6)
      }
    }
  }
  for (const { geometry, material, poses, tints } of batches.values()) {
    const mesh = new T.InstancedMesh(geometry, material, poses.length)
    poses.forEach((m, i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, tints[i])
    })
    mesh.castShadow = material !== shade && material !== glow
    scene.add(mesh)
  }
}
export function roadside(scene: T.Scene) {
  for (let from = -36; from < routeEnd; from += 72) section(scene, from)
}
