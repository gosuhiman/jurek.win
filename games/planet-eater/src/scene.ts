import { nebula } from './nebula.ts'
import * as T from 'three'

function $<K extends keyof HTMLElementTagNameMap>(selector: K): HTMLElementTagNameMap[K]
function $(selector: string): HTMLElement
function $(selector: string) {
  const element = document.querySelector<HTMLElement>(selector)
  if (!element) throw new Error('Missing element ' + selector)
  return element
}
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
document.body.appendChild(renderer.domElement)
const scene = new T.Scene()
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
camera.position.z = 40
scene.add(new T.HemisphereLight(0xfffaff, 0x8480ff, 1.55))
const sun = new T.DirectionalLight(0xfff4e3, 2.25)
sun.position.set(-4, 6, 4)
scene.add(sun, nebula())
export { scene, renderer, camera, $ }
