import * as T from 'three'

function $<K extends keyof HTMLElementTagNameMap>(selector: K): HTMLElementTagNameMap[K]
function $(selector: string): HTMLElement
function $(selector: string) {
  const element = document.querySelector<HTMLElement>(selector)
  if (!element) throw new Error('Missing element ' + selector)
  return element
}
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(57, 1, 0.1, 320)
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
document.body.appendChild(renderer.domElement)
scene.fog = new T.Fog(0xff9575, 42, 150)
scene.add(new T.HemisphereLight(0xfffaff, 0xd398ff, 1.8))
const sun = new T.DirectionalLight(0xffebcc, 2.4)
sun.position.set(-5, 9, 4)
scene.add(sun)
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = Math.max(57, Math.min(92, 62 / camera.aspect))
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight)
}
window.onresize = resize
resize()
const cube = new T.BoxGeometry(),
  wheel = new T.CylinderGeometry(0.46, 0.46, 0.39, 20)
function part(
  parent: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  lit = false,
  geo: T.BufferGeometry = cube,
) {
  const material = lit ? new T.MeshBasicMaterial({ color }) : new T.MeshStandardMaterial({ color })
  const m = new T.Mesh(geo, material)
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  parent.add(m)
  return m
}
const dark = 0x17122d,
  cyan = 0x4fffee,
  yellow = 0xffb400
const disc = part(scene, 0xffed94, 0, 20, -170, 24, 24, 1, true, new T.CircleGeometry(1, 64))
disc.material.fog = false
disc.material.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying float height;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nheight=uv.y;')
  shader.fragmentShader =
    'varying float height;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
 if(height<.46&&fract(height*15.)<(.46-height)*1.1)discard;
 diffuseColor.rgb=mix(vec3(1.,.11,.15),vec3(1.,.94,.37),smoothstep(.04,.77,height));
 `,
    )
}
part(scene, 0x762850, 0, -0.6, -55, 400, 1, 200)
export { scene, part, yellow, dark, cyan, wheel, $, camera, sun, cube, renderer }
