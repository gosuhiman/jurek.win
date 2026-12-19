import * as T from 'three'
import { scene, part, yellow, dark, cyan, wheel } from './scene.ts'
import { cars } from './garage.ts'

const car = new T.Group()
scene.add(car)
const jets: ReturnType<typeof part>[] = []
const scratches: ReturnType<typeof part>[] = []
function coachwork(color: number, sections: number[][]) {
  const vs = [],
    indices = []
  for (const [z, y, w, top, roof] of sections) {
    const n = vs.length / 3
    vs.push(-w, y, z, w, y, z, roof, top, z, -roof, top, z)
    if (n)
      for (let k = 0; k < 4; k++) {
        const a = n + k,
          b = n + ((k + 1) % 4)
        indices.push(a - 4, b - 4, b, b, a, a - 4)
      }
  }
  const n = vs.length / 3 - 4
  indices.push(0, 2, 1, 0, 3, 2, n, n + 1, n + 2, n, n + 2, n + 3)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vs, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh = part(car, color, 0, 0, 0, 1, 1, 1, false, geo)
  if (mesh.material instanceof T.MeshStandardMaterial) mesh.material.roughness = 0.29
  mesh.material.side = T.DoubleSide
}
coachwork(yellow, [
  [-2.2, 0.36, 1, 0.85, 1.02],
  [-1.85, 0.32, 1.17, 1, 1.1],
  [-0.92, 0.34, 1.22, 1.11, 1.1],
  [1.68, 0.34, 1.2, 1.13, 1.1],
  [2.18, 0.41, 1.1, 1, 1.06],
])
coachwork(0x21395a, [
  [-1.17, 1.05, 1.08, 1.09, 1],
  [-0.39, 1.04, 1.09, 1.68, 0.9],
  [0.75, 1.04, 1.06, 1.7, 0.88],
  [1.54, 1.04, 1.04, 1.14, 1],
])
part(car, yellow, 0, 1.7, 0.18, 1.82, 0.085, 1.2)
part(car, dark, 0, 0.43, 2.17, 2.15, 0.18, 0.13)
part(car, 0xffffff, 0, 0.74, 2.198, 0.69, 0.22, 0.034)
const plate = document.createElement('canvas')
plate.width = 256
plate.height = 64
const ink = plate.getContext('2d')!
ink.fillStyle = 'white'
ink.fillRect(0, 0, 256, 64)
ink.fillStyle = '#192554'
ink.font = 'bold 49px Arial'
ink.fillText('TURBO', 37, 51)
const tag = part(car, 0xffffff, 0, 0.74, 2.22, 0.7, 0.21, 0.01, true)
tag.material.map = new T.CanvasTexture(plate)
part(car, 0x141622, 0, 0.57, -2.21, 1.35, 0.28, 0.05)
part(car, dark, 0, 1.36, 1.94, 2.4, 0.09, 0.38)
for (const side of [-1, 1]) {
  part(car, dark, side * 0.85, 1.23, 1.9, 0.12, 0.32, 0.14)
  part(car, 0xff1746, side * 0.76, 0.87, 2.195, 0.57, 0.16, 0.07, true)
  part(car, 0xffc124, side * 0.99, 0.88, 2.236, 0.11, 0.11, 0.04, true)
  part(car, 0xffffff, side * 0.78, 0.81, -2.206, 0.45, 0.12, 0.055, true)
  part(car, 0x20232b, side * 1.03, 1.34, 0.17, 0.09, 0.66, 0.095).rotation.z = side * 0.28
  part(car, yellow, side * 0.97, 1.4, 1.12, 0.112, 0.96, 0.14).rotation.x = 0.93
  part(car, yellow, side * 0.97, 1.4, -0.78, 0.11, 0.97, 0.12).rotation.x = -0.93
  part(car, yellow, side * 1.25, 1.17, -0.66, 0.35, 0.17, 0.21)
  part(car, 0x9cadbe, side * 1.26, 1.18, -0.55, 0.27, 0.12, 0.03)
  const pipe = new T.CylinderGeometry(0.13, 0.14, 0.26, 16)
  part(car, 0x8996b6, side * 0.76, 0.42, 2.25, 1, 1, 1, false, pipe).rotation.x = Math.PI / 2
  part(car, 0x151021, side * 0.76, 0.42, 2.27, 0.74, 1, 0.74, true, pipe).rotation.x = Math.PI / 2
  part(car, 0x111425, side * 0.76, 0.87, 2.19, 0.67, 0.26, 0.055)
  part(car, 0xffcbba, side * 0.72, 0.9, 2.235, 0.4, 0.045, 0.02, true)
  part(car, 0xfff9cb, side * 0.31, 1.748, 0.18, 0.11, 0.008, 1.2, true)
  for (let i = 0; i < 4; i++) part(car, dark, side * (0.08 + i * 0.135), 0.355, 2.19, 0.05, 0.22, 0.28)
  for (const z of [-1.34, 1.34]) {
    part(car, 0x100e21, side * 1.11, 0.47, z, 1, 1, 1, false, wheel).rotation.z = Math.PI / 2
    part(car, 0xbcc3d4, side * 1.31, 0.47, z, 0.66, 0.05, 0.66, false, wheel).rotation.z = Math.PI / 2
    for (let i = 0; i < 5; i++)
      part(car, 0x323445, side * 1.33, 0.47, z, 0.03, 0.54, 0.046).rotation.x = (i * Math.PI) / 5
  }
  const plume = new T.ConeGeometry(0.5, 1, 16).rotateX(Math.PI / 2)
  const jet = part(car, cyan, side * 0.76, 0.42, 2.57, 0.32, 0.28, 0.73, true, plume)
  jet.material.transparent = true
  jet.material.depthWrite = false
  jet.material.blending = T.AdditiveBlending
  jet.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying float tail;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntail=position.z+.5;')
    shader.fragmentShader =
      'varying float tail;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
    diffuseColor=vec4(mix(vec3(.82,1.,1.),vec3(.09,.27,1.),smoothstep(.0,.7,tail)),1.-tail*tail);
   `,
      )
  }
  jets.push(jet)
  for (let i = 0; i < 6; i++) {
    const m = part(
      car,
      i % 2 ? 0xe1dfd5 : 0x442f30,
      side * (0.4 + i * 0.06),
      0.57 + i * 0.056,
      2.24,
      0.58,
      0.021,
      0.015,
    )
    m.rotation.z = side * (0.19 + i * 0.038)
    m.visible = false
    scratches.push(m)
  }
}
const paint = car.children.filter(
  (m): m is ReturnType<typeof part> => m instanceof T.Mesh && m.material.color.getHex() === yellow,
)
const wing = car.children.filter((m) => m.position.z > 1.8 && m.position.y > 1.2)
const fins: ReturnType<typeof part>[] = []
for (const side of [-1, 1]) fins.push(part(car, cyan, side * 1.04, 1.61, 1.38, 0.1, 0.94, 1.3, true))
function styleCar(index: number) {
  const [, , color, w, h, d] = cars[index]
  car.scale.set(w, h, d)
  for (const m of paint) m.material.color.setHex(color)
  for (const m of wing) m.visible = index >= 2
  for (const m of fins) m.visible = index >= 4
}
export { styleCar, jets, car, paint, scratches }
