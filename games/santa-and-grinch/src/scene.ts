import * as T from 'three'

function $<K extends keyof HTMLElementTagNameMap>(selector: K): HTMLElementTagNameMap[K]
function $(selector: string): HTMLElement
function $(selector: string) {
  const element = document.querySelector<HTMLElement>(selector)
  if (!element) throw new Error('Missing element ' + selector)
  return element
}
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 1, 0.1, 140)
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
document.body.appendChild(renderer.domElement)
scene.fog = new T.Fog(0x99b9f4, 16, 75)
scene.add(new T.HemisphereLight(0xfffaff, 0xbcdcff, 1.8))
const sun = new T.DirectionalLight(0xffefd0, 2)
sun.position.set(-5, 9, 3)
scene.add(sun)
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.position.set(0, 7, Math.max(11, 7 / camera.aspect))
  camera.lookAt(0, 0, -4)
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight)
}
window.onresize = resize
resize()
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(0.5, 20, 14),
  cone = new T.ConeGeometry(0.5, 1, 12)
const red = 0xe51638,
  white = 0xfffaff,
  gold = 0xffbf22
function group(x: number, y: number, z: number) {
  const g = new T.Group()
  scene.add(g)
  g.position.set(x, y, z)
  return g
}
function part(
  parent: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  geo: T.BufferGeometry = cube,
  bright = false,
) {
  const mat = bright ? new T.MeshBasicMaterial({ color }) : new T.MeshStandardMaterial({ color })
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  parent.add(m)
  return m
}
export { group, part, white, cube, cone, gold, $, red, sphere, camera, renderer, scene }
