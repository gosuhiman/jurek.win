import type { Sword } from './types.ts'
import * as THREE from 'three'
import { scene } from './engine.ts'
import { makeBox, makeLimb } from './helpers.ts'
import { game } from './state.ts'
const SKIN = 0xffcc99 // skora
const SHIRT = 0xff3b30 // koszulka
const PANTS = 0x2255cc // spodnie
const HAIR = 0x4a2f1a // wlosy

const player = new THREE.Group() // stopy sa na wysokosci 0
player.rotation.order = 'YXZ' // zeby mogl sie pochylac do przodu przy plywaniu

const torso = makeBox(0.6, 0.7, 0.3, SHIRT)
torso.position.y = 1.05
player.add(torso)

const head = makeBox(0.45, 0.45, 0.45, SKIN)
head.position.y = 1.65
player.add(head)

const hair = makeBox(0.5, 0.15, 0.5, HAIR)
hair.position.y = 1.9
player.add(hair)

// Czapka: daszek i wieza z klockow
const HAT_BLOCKS = 20 // ile klockow ma czapka
const HAT_BLOCK_HEIGHT = 0.2
const brim = makeBox(0.7, 0.06, 0.7, 0x222222)
brim.position.y = 2.0
player.add(brim)
for (let i = 0; i < HAT_BLOCKS; i++) {
  const color = i % 2 === 0 ? 0xffd500 : 0x7b2cff // zolty i fioletowy na zmiane
  const block = makeBox(0.4, HAT_BLOCK_HEIGHT, 0.4, color)
  block.position.y = 2.03 + HAT_BLOCK_HEIGHT / 2 + i * HAT_BLOCK_HEIGHT
  player.add(block)
}

const eyeL = makeBox(0.08, 0.08, 0.02, 0x222222)
eyeL.position.set(-0.1, 1.7, 0.23)
player.add(eyeL)
const eyeR = makeBox(0.08, 0.08, 0.02, 0x222222)
eyeR.position.set(0.1, 1.7, 0.23)
player.add(eyeR)

const armL = makeLimb(0.2, 0.7, 0.2, SKIN, -0.4, 1.4)
const armR = makeLimb(0.2, 0.7, 0.2, SKIN, 0.4, 1.4)
const legL = makeLimb(0.25, 0.7, 0.25, PANTS, -0.15, 0.7)
const legR = makeLimb(0.25, 0.7, 0.25, PANTS, 0.15, 0.7)
player.add(armL, armR, legL, legR)

scene.add(player)

// Miecz w prawej rece (widac go dopiero po otwarciu skrzyni)
const sword = new THREE.Group()
const blade = makeBox(0.12, 0.06, 1.3, 0xffffff) // kolor ustawia sie po zdobyciu miecza
blade.position.z = 0.8
const guard = makeBox(0.45, 0.1, 0.1, 0xffffff)
guard.position.z = 0.15
const handle = makeBox(0.1, 0.1, 0.25, 0x5d4037)
sword.add(blade, guard, handle)

// Klejnoty na mieczu (widac je tylko na szarym mieczu z klejnotami)
const gems = new THREE.Group()
;[
  [0xff1744, 0.45],
  [0x00e676, 0.8],
  [0xd500f9, 1.15],
].forEach(([gemColor, z]) => {
  const gem = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.12, 0.12),
    new THREE.MeshBasicMaterial({ color: gemColor }),
  )
  gem.position.z = z
  gems.add(gem)
})
const guardGem = new THREE.Mesh(
  new THREE.BoxGeometry(0.16, 0.16, 0.16),
  new THREE.MeshBasicMaterial({ color: 0x2979ff }),
)
guardGem.position.z = 0.15
gems.add(guardGem)
gems.visible = false
sword.add(gems)
sword.position.set(0, -0.68, 0.05)
sword.visible = false
armR.add(sword)

// Niebieska banka dookola bohatera, kiedy dziala tarcza
const bubble = new THREE.Mesh(
  new THREE.SphereGeometry(1.5, 20, 14),
  new THREE.MeshBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.3, depthWrite: false }),
)
bubble.position.y = 1
bubble.visible = false
player.add(bubble)

export { player }

// Zaklada bohaterowi miecz ze skrzyni. "reward" to jeden z mieczy z chests.ts.
export function equipSword(reward: Sword) {
  blade.material.color.set(reward.blade)
  blade.material.emissive.set(reward.glow)
  guard.material.color.set(reward.guard)
  gems.visible = reward.gems === true
  sword.visible = true
}

export function showBubble() {
  bubble.visible = game.shieldTimer > 0
}

export { armL, armR, legL, legR }
