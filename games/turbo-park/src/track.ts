import { bend } from './highway.ts'
import * as T from 'three'
import { scene, part, cyan, dark } from './scene.ts'

const shade = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0x100b23 })
shade.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec2 footprint;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfootprint=position.xy;')
  shader.fragmentShader =
    'varying vec2 footprint;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
 vec2 dist=max(abs(footprint)-vec2(.21,.29),0.);
 diffuseColor.a=.82*(1.-smoothstep(.0,.21,length(dist)));
 `,
    )
}
const shadow = new T.Group()
const contact = new T.Mesh(new T.PlaneGeometry(), shade)
contact.scale.set(4.2, 6, 1)
contact.rotation.x = -Math.PI / 2
shadow.position.y = 0.045
shadow.add(contact)
scene.add(shadow)
const rows: T.Group[] = []
for (let i = 0; i < 38; i++) {
  const row = new T.Group()
  rows.push(row)
  scene.add(row)
  for (const side of [-1, 1]) {
    if (i % 3 === 0) {
      part(row, dark, side * 8, 1, 0, 0.21, 2, 0.21)
      part(row, cyan, side * 8, 2, 0, 0.25, 0.86, 0.25, true)
      const height = 5 + Math.random() * 18
      part(
        row,
        0x602857,
        side * (22 + Math.random() * 18),
        height / 2 - 2,
        0,
        15,
        height,
        15,
        false,
        new T.ConeGeometry(1, 1, 5),
      )
    }
  }
}
const obstacles: { group: T.Group; at: number; lane: number; ramp: boolean; passed: boolean }[] = []
for (let i = 1; i <= 29; i++) {
  const at = i * 50,
    ramp = i % 4 === 2,
    lane = [0, -5, 5, 0, 5, -5, 0, 5, -5][i % 9]
  const group = new T.Group()
  scene.add(group)
  if (ramp) {
    const slope = part(group, 0x03b899, 0, 1, 4, 4.9, 0.15, 8.25, true)
    slope.rotation.x = 0.245
    for (let k = 0; k < 3; k++)
      for (const side of [-1, 1]) {
        const arrow = part(group, 0xf5ff98, side * 0.77, 1.78 - k * 0.5, 1.5 + k * 2, 1.9, 0.12, 0.48, true)
        arrow.rotation.order = 'XYZ'
        arrow.rotation.x = 0.245
        arrow.rotation.y = -side * 0.53
      }
  } else {
    part(group, 0xdd2140, 0, 0.88, 0, 4.3, 1.76, 1.1)
    for (let k = -1; k <= 1; k++)
      part(group, 0xfff5dc, k * 1.32, 0.9, 0.57, 0.53, 1.68, 0.05, true).rotation.z = -0.42
  }
  // Shear the eight-metre ramp so both ends stay centered in its lane.
  if (ramp) {
    group.matrixAutoUpdate = false
    group.matrix.makeShear(0, 0, 0, 0, (bend(at - 8) - bend(at)) / 8, 0)
  }
  obstacles.push({ group, at, lane, ramp, passed: false })
}
const finish = new T.Group()
scene.add(finish)
for (const side of [-1, 1]) part(finish, dark, side * 7.7, 3, 0, 0.49, 6, 0.49)
for (let i = 0; i < 20; i++)
  for (let j = 0; j < 2; j++)
    part(finish, (i + j) % 2 ? dark : 0xffffff, i * 0.8 - 7.6, 5.5 + j * 0.8, 0, 0.8, 0.8, 0.48, true)
export { obstacles, shadow, rows, finish }
