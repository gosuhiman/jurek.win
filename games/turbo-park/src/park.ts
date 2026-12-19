import { sunset } from './sunset.ts'
import * as T from 'three'
import type * as C from 'cannon-es'
import { sun, part, cube, cyan } from './scene.ts'

const park = new T.Scene()
park.add(sunset())
park.fog = new T.Fog(0xff9575, 95, 250)
export const parkLight = sun.clone()
park.add(parkLight, parkLight.target, new T.HemisphereLight(0xfffaff, 0xd398ff, 1.8))
const lot = part(park, 0x423958, 0, -0.5, 0, 480, 1, 480)
lot.receiveShadow = true
lot.material.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <map_fragment>',
    `
 #include <map_fragment>
 vec2 coords=vMapUv*1.5;
 vec2 grid=abs(fract(coords+.5)-.5)/max(fwidth(coords),vec2(.004));
 float paint=1.-smoothstep(.0,1.15,min(grid.x,grid.y));
 diffuseColor.rgb+=vec3(.17,.13,.33)*paint;
 `,
  )
}
for (const side of [-1, 1]) {
  part(park, 0xef3256, side * 240, 1, 0, 1, 2, 480)
  part(park, 0xef3256, 0, 1, side * 240, 480, 2, 1)
}
type Piece = { m: T.Mesh; start: T.Vector3; body: C.Body | null }
const ramps: T.Group[] = [],
  towers: { pieces: Piece[]; kind: number }[] = []
const barrel = new T.CylinderGeometry(0.5, 0.5, 1, 24)
const ball = new T.SphereGeometry(0.5, 16, 12)
const palette = [0xff6153, 0xffcb22, 0x04c2cc, 0xa476ff]
function tower(cx: number, cz: number, kind: number) {
  const pieces: Piece[] = []
  for (let row = 0; row < 3; row++) {
    for (let n = 0; n < 3 - row; n++) {
      const geo = kind === 0 ? cube : kind === 1 ? barrel : ball
      const x = cx + (n - 1 + row * 0.5) * 2.5
      const y = 1.25 + row * (kind === 2 ? 2.16 : 2.5)
      const m = part(park, palette[(row + n + kind) % 4], x, y, cz, 2.48, 2.48, 2.48, false, geo)
      m.castShadow = true
      m.material.name = ['Crate', 'Drum', 'Ball'][kind]
      pieces.push({ m, start: m.position.clone(), body: null })
    }
  }
  towers.push({ pieces, kind })
}
tower(0, 18, 0)
tower(-12, 10, 1)
tower(12, 10, 2)
for (let i = -3; i <= 3; i++)
  for (let j = -3; j <= 3; j++) {
    const ramp = new T.Group()
    ramp.position.set(i * 54, 0, j * 54)
    ramp.rotation.y = (((i + j) % 4) * Math.PI) / 2
    park.add(ramp)
    ramps.push(ramp)
    const surface = part(ramp, 0x02c899, 0, 2, 0, 13, 0.22, 16.49)
    surface.castShadow = surface.receiveShadow = true
    surface.rotation.x = Math.atan(0.25)
    for (let k = -1; k <= 1; k++)
      for (const side of [-1, 1]) {
        const m = part(ramp, 0xffef63, side * 1.95, 2.2 - k, k * 4, 4.7, 0.1, 1, true)
        m.rotation.x = surface.rotation.x
        m.rotation.y = -side * 0.53
      }
    for (const side of [-1, 1]) part(ramp, cyan, side * 6.4, 2, -8, 0.25, 4, 0.25, true)
    if (Math.abs(i) < 3 && Math.abs(j) < 3) tower(i * 54 + 24, j * 54 + 20, Math.abs(i + j + 6) % 3)
    if (Math.abs(i) < 3 && Math.abs(j) < 3) tower(i * 54 - 17, j * 54 - 17, Math.abs(i - j + 7) % 3)
  }
export { park, ramps, type Piece, towers, ball, barrel, palette }
