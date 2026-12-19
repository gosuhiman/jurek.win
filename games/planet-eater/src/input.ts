import * as T from 'three'
import { renderer } from './scene.ts'

const keys = new Set<string>()
let pointer: PointerEvent | null = null
function release() {
  pointer = null
  keys.clear()
}
window.onblur = release
window.onkeydown = (e) => keys.add(e.code)
window.onkeyup = (e) => keys.delete(e.code)
const view = renderer.domElement
view.onpointerdown = (e) => {
  view.setPointerCapture(e.pointerId)
  pointer = e
}
view.onpointermove = (e) => {
  if (pointer) pointer = e
}
view.onlostpointercapture = () => (pointer = null)
function direction() {
  const pressed = (...codes: string[]) => Number(codes.some((code) => keys.has(code)))
  const v = new T.Vector2(
    pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft'),
    pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'KeyT', 'ArrowDown'),
  )
  if (pointer) {
    v.set(pointer.clientX - innerWidth / 2, innerHeight / 2 - pointer.clientY)
    if (v.length() < 12) v.set(0, 0)
  }
  return v.normalize()
}
export { release, direction }
