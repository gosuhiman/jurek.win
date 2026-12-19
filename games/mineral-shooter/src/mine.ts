import { steel } from './gems.ts'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { scene } from './scene.ts'

const shop = document.querySelector('dialog')!
const header = document.querySelector('header')!
const footer = document.querySelector('footer')!
const mine = new THREE.Group()
mine.visible = false
scene.add(mine)

function box(
  parent: THREE.Object3D,
  color: number,
  x: number,
  y: number,
  w: number,
  h: number,
  z = 0,
  depth = 1,
) {
  const part = new THREE.Mesh(
    new RoundedBoxGeometry(w, h, depth, 2, Math.min(w, h, depth) * 0.28),
    new THREE.MeshLambertMaterial({ color }),
  )
  part.position.set(x, y, z)
  parent.add(part)
  return part
}

const cart = new THREE.Group()
const zombie = new THREE.Group()
mine.add(cart, zombie)
const rail = box(mine, 0x9293bb, 0, -26, 1, 2, 0, 3)
const ties = Array.from({ length: 42 }, () => box(mine, 0x75463b, 0, -28, 4, 3, 0, 13))
function oval(
  parent: THREE.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 20, 14),
    new THREE.MeshPhongMaterial({ color, shininess: 25 }),
  )
  mesh.scale.set(w, h, d)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

const wheels: THREE.Object3D[] = []
cart.rotation.y = 0.46
for (const x of [-5, 5]) {
  for (const z of [-4, 4]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.6, 2, 24),
      new THREE.MeshPhongMaterial({ color: 0x232139 }),
    )
    wheel.rotation.x = Math.PI / 2
    wheel.position.set(x, 2.6, z)
    cart.add(wheel)
    const hub = box(cart, 0xffc240, x, 2.6, 2.5, 2.5, z + 1)
    wheels.push(hub)
  }
  for (const y of [7, 12]) oval(cart, 0xb9edff, x, y, 5, 0.6, 0.6, 0.5)
}
box(cart, 0x255492, 0, 9, 17, 10, 0, 10).material.map = steel()
for (const x of [-6.6, 6.6]) {
  box(cart, 0x16355f, x, 9, 1, 9, 5, 1)
  for (const y of [6, 9, 12]) oval(cart, 0xffcb45, x, y, 5.6, 0.36, 0.36, 0.22)
}
for (const x of [-7, 7]) box(cart, 0x89b8de, x, 4.7, 3, 1, 0, 11)
for (let i = -1; i <= 1; i++) box(cart, 0xce6010, i * 1.65, 23, -0.2, 0.6, 4.8, 7.5)
box(cart, 0x8ddbef, 0, 14, 19, 2, 0, 12)
box(cart, 0xffb529, 0, 9, 5, 5, 5).rotation.z = Math.PI / 4
oval(cart, 0xffbd89, 0, 19, 0, 5, 5, 4.7)
for (const x of [-2, 2]) {
  oval(cart, 0x291832, x, 19, 4.3, 0.7, 1, 0.6)
  oval(cart, 0xffffff, x + 0.2, 19.4, 4.8, 0.2, 0.2, 0.2)
  oval(cart, 0xe18052, x * 2.4, 18, 0, 1, 1.4, 1)
  oval(cart, 0xf6a039, x * 2.5, 15, 5, 1.6, 1.4, 1.6)
}
oval(cart, 0x6a2630, 0, 17, 4.3, 1.1, 0.42, 0.3)
oval(cart, 0xffa914, 0, 21, 0, 5.7, 4.6, 5.6)
oval(cart, 0xffc52a, 0, 21, 1, 6.4, 0.75, 6)
oval(cart, 0x343959, 0, 23, 5, 2, 2, 1)
oval(cart, 0xffffce, 0, 23, 5.7, 1.5, 1.5, 0.8)

zombie.rotation.y = -0.65
const legs = [-2, 2].map((x) => {
  const leg = box(zombie, 0x423388, x, 3, 3.4, 6, 0, 3.5)
  oval(leg, 0x292039, 0, -2, 0.7, 2, 1.3, 2.8)
  return leg
})
box(zombie, 0x179891, 0, 10, 8, 10, 0, 5)
for (const x of [-4, 4]) {
  box(zombie, 0x84cf43, x, 11, 3, 3, 4, 10)
  oval(zombie, 0x91dc49, x, 11, 9, 1.8, 1.8, 2)
}
const head = box(zombie, 0x91dc49, 0, 19, 12, 11, 0, 10)
const pinkSeconds = 10
const zombieSkin = (zombie.children as THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>[])
  .filter((part) => [0x84cf43, 0x91dc49].includes(part.material.color.getHex()))
  .map((part) => ({ material: part.material, original: part.material.color.clone() }))
const pinkSkin = new THREE.Color(0xff60bc)
for (const x of [-2.7, 2.7]) {
  oval(zombie, 0xfff5c2, x, 20, 5, 2, 2, 1)
  oval(zombie, 0x22132c, x - 0.35, 20, 5.9, 0.8, 1, 0.4)
  box(zombie, 0x295a39, x, 22, 4, 0.85, 5.5).rotation.z = x * 0.12
}
oval(zombie, 0x352448, 0, 16.7, 5, 2.7, 1.2, 0.5)
box(zombie, 0xfffee1, 1, 17, 1.3, 1.4, 5.5)
box(zombie, 0x255344, 0, 24, 11.6, 2.6, -0.5, 9)
const health = box(zombie, 0xff4262, 0, 28, 12, 1.5)
const flames = [-4, 0, 4].map((x) => {
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(3, 9, 5),
    new THREE.MeshBasicMaterial({ color: x ? 0xff5100 : 0xffd323 }),
  )
  flame.position.set(x, 8, 4)
  zombie.add(flame)
  return flame
})
export {
  mine,
  box,
  zombie,
  footer,
  header,
  cart,
  shop,
  flames,
  head,
  pinkSeconds,
  pinkSkin,
  zombieSkin,
  health,
  legs,
  ties,
  rail,
  wheels,
}
