import * as T from 'three'
import { round } from './round.ts'
const profile = [
  [0, -1],
  [0.78, -0.66],
  [0.9, 0.38],
  [0.65, 0.63],
  [0, 1.3],
]
const quartz = new T.LatheGeometry(
  profile.map(([r, y]) => new T.Vector2(r, y)),
  6,
)
const clock = { value: 0 }
export function crystal() {
  const material = new T.MeshPhongMaterial({ flatShading: true, shininess: 30, specular: 0xffe6cc })
  material.name = 'Crystal'
  material.onBeforeCompile = (shader) => {
    shader.uniforms.gemTime = clock
    shader.vertexShader =
      'varying vec3 facet;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfacet=position;')
    shader.fragmentShader =
      'uniform float gemTime; varying vec3 facet;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 float vein=facet.y+.21*facet.x+.07*sin(8.*facet.z);
 float shine=pow(max(0.,cos(vein*1.6-gemTime*2.)),64.);
 outgoingLight+=vec3(.39,.45,.56)*shine+.012*sin(vein*12.)+.013+.12*max(facet.y,0.);
 #include <opaque_fragment>`,
      )
  }
  const mesh = new T.Mesh(quartz, material)
  mesh.onBeforeRender = () => {
    clock.value = round.clock
  }
  return mesh
}
export function steel() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#eeeef6'
  ctx.fillRect(0, 0, 128, 128)
  for (let y = 0; y < 128; y++) {
    ctx.fillStyle = y % 32 < 2 ? '#878da5' : y % 3 ? '#ffffff1a' : '#45486620'
    ctx.fillRect(0, y, 128, 1)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
