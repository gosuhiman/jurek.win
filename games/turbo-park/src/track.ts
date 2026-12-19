import { center } from './route.ts'
import * as T from 'three'
import { scene, part, dark } from './scene.ts'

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
const obstacles: { group: T.Group; at: number; lane: number; ramp: boolean; passed: boolean }[] = []
for (let i = 1; i <= 29; i++) {
  const at = i * 50,
    ramp = i % 4 === 2,
    lane = [0, -5, 5, 0, 5, -5, 0, 5, -5][i % 9]
  const group = new T.Group()
  scene.add(group)
  if (ramp) {
    const slope = part(group, 0x03b899, 0, 1, 4, 4.9, 0.15, 8.25, true)
    slope.rotation.x = Math.atan(0.25)
    slope.castShadow = true
    const panel = new T.Shape()
    panel.moveTo(0, 0)
    panel.lineTo(8, 0)
    panel.lineTo(0, 2)
    panel.closePath()
    for (const side of [-1, 1]) {
      const wall = part(group, 0x214054, side * 2.39, 0, 0, 1, 1, 1, false, new T.ShapeGeometry(panel))
      wall.rotation.y = -Math.PI / 2
      wall.material.side = T.DoubleSide
      part(group, 0x92ffdc, side * 2.32, 1.09, 4, 0.095, 0.07, 8.23, true).rotation.x = slope.rotation.x
    }
    part(group, 0x204163, 0, 0.98, 0, 4.78, 1.96, 0.06)
    for (let k = 0; k < 3; k++)
      for (const side of [-1, 1]) {
        const arrow = part(group, 0xf5ff98, side * 0.77, 1.78 - k * 0.5, 1.5 + k * 2, 1.9, 0.12, 0.48, true)
        arrow.rotation.order = 'XYZ'
        arrow.rotation.x = 0.245
        arrow.rotation.y = -side * 0.53
      }
  } else {
    part(group, 0xdd2140, 0, 0.88, 0, 4.3, 1.76, 1.1).castShadow = true
    for (const sign of [-1, 1]) {
      part(group, dark, sign * 1.63, 0.105, 0, 0.62, 0.21, 1.62)
      part(group, 0xffb93c, sign * 1.86, 1.85, 0, 0.26, 0.23, 0.26, true)
    }
    for (let k = -1; k <= 1; k++)
      part(group, 0xfff5dc, k * 1.32, 0.9, 0.57, 0.53, 1.68, 0.05, true).rotation.z = -0.42
  }
  // Shear the eight-metre ramp so both ends stay centered in its lane.
  if (ramp) {
    group.matrixAutoUpdate = false
    group.matrix.makeShear(0, 0, 0, 0, (center(at - 8) - center(at)) / 8, 0)
  }
  obstacles.push({ group, at, lane, ramp, passed: false })
}
const finish = new T.Group()
scene.add(finish)
for (const side of [-1, 1]) part(finish, dark, side * 7.7, 3, 0, 0.49, 6, 0.49)
for (let i = 0; i < 20; i++)
  for (let j = 0; j < 2; j++)
    part(finish, (i + j) % 2 ? dark : 0xffffff, i * 0.8 - 7.6, 5.5 + j * 0.8, 0, 0.8, 0.8, 0.48, true)
export { obstacles, shadow, finish }
