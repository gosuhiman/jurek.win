import * as THREE from 'three'
import { mine, box, zombie } from './mine.ts'

const pick = new THREE.Group()
const arrow = new THREE.Group()
mine.add(pick, arrow)
pick.visible = arrow.visible = false
box(pick, 0xb36a22, 0, 0, 1.4, 10)
box(pick, 0xd5edff, 0, 4, 9, 2)
for (const x of [-4, 4]) box(pick, 0x83a1cd, x, 3, 2, 3)
const shaft = box(arrow, 0xffffff, 0, 0, 10, 1)
box(arrow, 0xffffff, 5, 0, 2, 2).rotation.z = Math.PI / 4

const types = ['Zwykłe', '☠️ Trujące', '❄️ Spowalniające', '🔥 Ogniste']
const colors = [0xffffff, 0x94ff05, 0x15ddff, 0xff6300]
const owned = new Set([0])
const lifeFrame = box(mine, 0x14203c, 0, 0, 18, 2.6, 9)
const lifeBar = box(mine, 0x40ff76, 0, 0, 17, 1.8, 10)
const bow = new THREE.Mesh(
  new THREE.TorusGeometry(5, 0.55, 8, 20, Math.PI),
  new THREE.MeshLambertMaterial({ color: 0xffae35 }),
)
bow.rotation.z = Math.PI / 2
bow.position.set(-4, 12, 10)
bow.visible = false
zombie.add(bow)
const incoming = arrow.clone()
;(incoming.children[0] as THREE.Mesh).material = new THREE.MeshBasicMaterial({ color: 0xff4538 })
incoming.visible = false
mine.add(incoming)
const origin = new THREE.Vector3()
export { bow, incoming, origin, lifeFrame, lifeBar, owned, types, colors, shaft, pick, arrow }
