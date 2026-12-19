import * as T from 'three'
import { cube, scene, part, white } from './scene.ts'

const warning = part(scene, 0xff1649, 0, 0.055, -3, 2.94, 0.02, 16, cube, true)
warning.material.transparent = true
const beam = part(scene, 0xff0044, 0, 0.65, 0, 8, 0.28, 0.28, cube, true)
const snowGeo = new T.BufferGeometry()
const flakes = Float32Array.from({ length: 3900 }, (_, i) =>
  i % 3 === 0 ? Math.random() * 48 - 24 : i % 3 === 1 ? Math.random() * 22 : Math.random() * 60 - 50,
)
snowGeo.setAttribute('position', new T.BufferAttribute(flakes, 3))
scene.add(new T.Points(snowGeo, new T.PointsMaterial({ color: white, size: 0.074 })))
export { beam, warning, snowGeo, flakes }
