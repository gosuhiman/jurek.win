import { approachTime } from './rules.ts'
import { levels } from './levels.ts'
import type * as THREE from 'three'
import { refresh, gate } from './shop.ts'
import { round } from './round.ts'
import {
  footer,
  zombie,
  cart,
  flames,
  head,
  pinkSeconds,
  pinkSkin,
  zombieSkin,
  health,
  legs,
  ties,
  rail,
  mine,
  wheels,
} from './mine.ts'
import { inventory } from './inventory.ts'
import { pick, colors } from './equipment.ts'
import { combat } from './combat.ts'
import { columns, blocks, ground, house, peaks, forest, backWall } from './terrain.ts'

function tick(dt: number) {
  round.clock += dt
  if (!round.stopped) round.distance += dt
  if ((levels[round.level].toll ?? 0) && !round.stopped && round.distance >= 12) {
    round.stopped = true
    gate.hidden = false
    gate.title = levels[round.level + 1].name
    gate.textContent = 'Zjazd za ' + (levels[round.level].toll ?? 0).toLocaleString('pl-PL') + ' zł'
    footer.innerText = '👷 Dalej czeka ' + levels[round.level + 1].name.toLowerCase() + '!'
    refresh()
  }
  const scale = Math.min(0.95, round.halfWidth / 36)
  const direction = round.level ? -1 : 1
  moveMine(scale, direction)
  moveBlocks()
  updateZombie(dt, scale, direction)
  updateShot(scale)
}
function moveMine(scale: number, direction: number) {
  backWall.material.uniforms.seconds.value = round.clock
  backWall.scale.x = round.halfWidth * 2.2
  forest.forEach((tree, i) => {
    tree.position.x = ((((i + 18 - ((round.distance * 0.6) % 18)) % 18) - 9) * round.halfWidth) / 8
  })
  wheels.forEach((wheel) => (wheel.rotation.z = -round.distance * 6))
  cart.rotation.y = round.level ? -0.46 : 0.46
  zombie.rotation.y = round.level ? 0.65 : -0.65

  mine.position.y = round.level ? -5 * Math.sin(Math.min(1, round.distance / 1.5) * Math.PI) : 0
  peaks.forEach((peak, i) => {
    peak.position.x = ((((i + 9 - ((round.distance * 0.12) % 9)) % 9) - 4.5) * round.halfWidth) / 3
    peak.scale.x = round.halfWidth / 70
  })
  house.visible = !!(levels[round.level].toll ?? 0) && round.distance > 8
  house.scale.setScalar(scale)
  house.position.set(direction * (0.38 + (12 - round.distance) * 0.35) * round.halfWidth, -8, -9)
  ground.scale.x = round.halfWidth * 2
  rail.position.y = -6
  ties.forEach((tie) => (tie.position.y = -8))
  rail.scale.x = round.halfWidth * 2
  ties.forEach((tie, i) => {
    tie.position.x = direction * (((i - 0.5 - ((round.distance * 2) % 1)) / 39) * 2 - 1) * round.halfWidth
    tie.scale.x = round.halfWidth / 140
  })
  cart.scale.setScalar(scale)
  cart.position.set(-direction * round.halfWidth * 0.66, -5 + 0.25 * Math.sin(round.distance * 13), 5)
}
function moveBlocks() {
  for (const block of blocks) {
    block.position.x = round.halfWidth * block.userData.fraction
    block.visible = (!block.userData.ceiling || round.level > 0) && round.clock >= block.userData.ready
    ;(
      block.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
    ).material.uniforms.time.value = round.clock
    block.scale.x = round.halfWidth / (6 * columns)
    const meter = block.userData.meter
    meter.position.set(block.position.x, block.position.y + 2, 10)
    meter.scale.x = block.scale.x
  }
}
function updateZombie(dt: number, scale: number, direction: number) {
  const approachSeconds = approachTime(round.level)
  round.travel += (dt / approachSeconds) * (round.effect === 2 ? 0.25 : 1)
  round.hp -= dt * (round.effect === 1 ? 1 : round.effect === 3 ? 2 : 0)
  round.duration -= dt
  if (round.duration <= 0) round.effect = 0
  combat(dt, scale, direction)
  zombie.scale.setScalar(scale)
  zombie.position.set(
    direction * (round.halfWidth * (0.8 - round.travel * 1.46) + 16 * scale * round.travel),
    -5,
    4,
  )
  legs.forEach((leg, i) => (leg.position.y = 3 + Math.sin(round.travel * 100 + i * Math.PI)))
  health.scale.x = Math.max(0, round.hp / round.maxHp)
  for (const { material, original } of zombieSkin) {
    material.color.copy(round.clock < pinkSeconds ? pinkSkin : original)
  }
  if (round.effect && round.clock >= pinkSeconds) head.material.color.set(colors[round.effect])
  flames.forEach((flame, i) => {
    flame.visible = round.effect === 3
    flame.scale.y = 1 + 0.35 * Math.sin(round.clock * 19 + i)
  })
}
function updateShot(scale: number) {
  if (round.stopped) gate.disabled = round.cash < (levels[round.level].toll ?? 0) || !!round.shot
  if (!round.shot) return
  const { target, tool, start, type } = round.shot
  const p = Math.min(1, (round.clock - start) / 0.32)
  tool.visible = true
  tool.position.lerpVectors(cart.position, target.position, p)
  tool.position.y += 16 * scale * (1 - p) + (target === zombie ? 12 * scale * p : 10 * Math.sin(p * Math.PI))
  tool.position.z += 8 * Math.sin(p * Math.PI)
  tool.rotation.z = tool === pick ? p * 10 : round.level ? Math.PI : 0
  tool.scale.setScalar(scale)
  if (p < 1) return
  tool.visible = false
  round.shot = null
  if (target === zombie) {
    round.hp -= round.damage
    round.effect = type
    round.duration = [0, 5, 6, 3][type]
    footer.innerText = ['Trafiony!', 'Zombie jest zatruty!', 'Zombie zwolnił!', 'Zombie płonie!'][type]
  } else {
    const block = target.userData
    const mined = levels[block.kind]
    block.remaining = Math.max(0, block.remaining - round.power)
    block.meter.visible = block.remaining > 0
    if (block.remaining) {
      block.fill.scale.x = block.remaining / mined.durability
      block.fill.position.x = -4.75 * (1 - block.fill.scale.x)
      footer.innerText = mined.name + ' • wytrzymałość ' + block.remaining + '/' + mined.durability
      return
    }
    inventory[block.kind] += round.power
    block.ready = round.clock + 1.6
    block.remaining = mined.durability
    target.visible = false
    footer.innerText = mined.name + ' +' + round.power + ' • ' + mined.price + ' zł za blok'
    refresh()
  }
}
export { tick }
