import { sparks, seconds } from '../../../graphics/particles.ts'
import { flowTexture, lavaGLSL } from '../../../graphics/magma.ts'
import * as T from 'three'
import { scene } from './scene.ts'
import { raceLength } from './rules.ts'
import { round } from './round.ts'

// The longitudinal coordinate is also the race distance used for collisions.
function center(s: number) {
  return 10 * Math.sin(s / 45) + 6 * Math.cos(s / 30)
}
export function bend(ahead: number) {
  return center(round.distance + ahead) - center(round.distance)
}
export function heading(s: number) {
  return -Math.atan((10 / 45) * Math.cos(s / 45) - 0.2 * Math.sin(s / 30))
}

const highway = new T.Group()
scene.add(highway)
const end = raceLength(5) + 155
function strip(profile: number[][], material: T.Material) {
  const pos: number[] = [],
    uv: number[] = [],
    index: number[] = []
  const width = profile.length
  const start = -20
  for (let s = start; s <= end; s++) {
    const x = center(s)
    for (const [offset, height] of profile) {
      pos.push(x + offset, height, -s)
      uv.push(offset, s)
    }
    if (s === start) continue
    for (let j = 0; j < width - 1; j++) {
      const a = (s - start - 1) * width + j
      index.push(a, a + 1, a + width, a + 1, a + 1 + width, a + width)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  highway.add(new T.Mesh(geo, material))
}

const pixels = new Uint8Array(256 * 256)
for (let i = 0; i < pixels.length; i++) pixels[i] = 128 + 110 * Math.sin(i * i * 1.711 + i * 23)
const grit = new T.DataTexture(pixels, 256, 256, T.RedFormat)
grit.wrapS = grit.wrapT = T.RepeatWrapping
grit.generateMipmaps = true
grit.minFilter = T.LinearMipmapLinearFilter
grit.magFilter = T.LinearFilter
grit.needsUpdate = true
const goal = { value: 0 }
const asphalt = new T.MeshBasicMaterial()
asphalt.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, {
    grit: { value: grit },
    convection: { value: flowTexture(T) },
    seconds,
    goal,
  })
  shader.vertexShader =
    'varying vec2 track;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntrack=uv;')
  shader.fragmentShader =
    `
 varying vec2 track;
 uniform sampler2D grit;
 uniform float goal;
 ${lavaGLSL}
 float stripe(float d,float w){
   float aa=clamp(fwidth(d)*.55,.001,.34);
   return 1.-smoothstep(w-aa,w+aa,abs(d));
 }
 ` +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
 float x=abs(track.x), s=track.y;
 float grain=texture2D(grit,track/6.).r;
 float tyre=stripe(mod(track.x+2.5,5.)-2.5,1.35);
 vec3 road=vec3(.044,.035,.092)*(.68+.75*grain-.19*tyre);
 road+=vec3(.062,.025,.048)*pow(x/7.5,4.);
 float dash=stripe(x-2.5,.075)*stripe(mod(s,4.)-2.,1.1);
 road=mix(road,vec3(1.,.88,.75),max(dash,stripe(x-6.78,.075)));
 road+=vec3(.04,.65,.82)*exp(-9.*abs(x-7.03));
 if(mod(s-100.,200.)<14. && s>0. && s<goal){
   road=magma(track*.19);
 }
 diffuseColor.rgb=road;
 `,
    )
}
strip(
  [
    [-7.5, 0],
    [7.5, 0],
  ],
  asphalt,
)
const kerb = new T.MeshBasicMaterial({ side: T.DoubleSide })
kerb.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec2 edge;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nedge=vec2(uv.y,position.y);',
    )
  shader.fragmentShader =
    'varying vec2 edge;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
 diffuseColor.rgb=mix(vec3(1.,.035,.13),vec3(1.,.87,.74),step(2.,mod(edge.x,4.)))*max(.2,.4+3.4*edge.y);
 `,
    )
}
for (const side of [-1, 1])
  strip(
    [
      [7.1 * side, 0],
      [7.17 * side, 0.18],
      [7.57 * side, 0.18],
      [7.65 * side, -0.11],
    ],
    kerb,
  )
const ash = sparks(T, 'lava', 185)
ash.scale.set(14, 2.8, 13)
scene.add(ash)
export function moveHighway() {
  highway.position.set(-center(round.distance), 0, round.distance)
  const pit = 100 + 200 * Math.floor((round.distance + 72) / 200)
  const gap = pit + 7 - round.distance
  ash.visible = pit < round.goal && gap < 130 && gap > -20
  ash.position.set(bend(gap), 0.09, -gap)
  goal.value = round.goal
}
