import { sunset } from './sunset.ts'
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
scene.fog = new T.Fog(0xff9069, 56, 170)
scene.add(new T.HemisphereLight(0xfffaff, 0xd398ff, 1.8))
const sun = new T.DirectionalLight(0xffebcc, 2.4)
sun.position.set(-5, 9, 4)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 1, far: 120 })
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(1024, 1024)
sun.shadow.normalBias = 0.035
sun.shadow.bias = -0.0002
scene.add(sun, sun.target)
export function trackLight(light: T.DirectionalLight, x: number, z: number) {
  light.target.position.set(x, 0, z - 8)
  light.position.set(x + 25, 32, z - 35)
}
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = Math.max(57, Math.min(92, 62 / camera.aspect))
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight)
}
window.onresize = resize
resize()
const cube = new T.BoxGeometry()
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
scene.add(sunset())
export { scene, part, yellow, dark, cyan, $, camera, sun, cube, renderer }
