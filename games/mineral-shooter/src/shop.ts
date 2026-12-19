import * as THREE from 'three'
import { levels, expansionStart, priceFactor } from './levels.ts'
import { header, footer, shop } from './mine.ts'
import { round } from './round.ts'
import { cinders, blocks, forest, peaks, backWall } from './terrain.ts'
import { sky, status } from './scene.ts'
import { spawnZombie } from './combat.ts'
import { owned, types } from './equipment.ts'
import { inventory } from './inventory.ts'
import { saveGame } from './save.ts'

const gate = document.createElement('button')
gate.hidden = true
header.append(gate)
function paintBlocks() {
  backWall.visible = round.level > 0
  cinders.visible = round.level >= 3
  backWall.material.uniforms.depthLevel.value = Math.min(4, round.level)
  sky.visible = false
  peaks.forEach((peak) => (peak.visible = !round.level))
  forest.forEach((tree) => (tree.visible = !round.level))
  document.body.style.background = 'linear-gradient(#206abd, #8fd8fc 32%, #ffdfb6 55%, #311736 56%)'
  blocks.forEach((block) => {
    const kind = block.userData.ceiling ? Math.max(0, round.level - 1) : round.level
    block.userData.kind = kind
    block.userData.remaining = levels[kind].durability
    block.userData.meter.visible = false
    const { rock, ore } = levels[kind]
    ;(
      block.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
    ).material.uniforms.tint.value
      .set(rock)
      .multiplyScalar(kind >= 2 ? 0.48 : 0.95)
    block.children.slice(1).forEach((part, i) => {
      if (part instanceof THREE.Mesh && part.geometry.type === 'RoundedBoxGeometry')
        part.visible = !round.level
      ;(part as THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>).material.color
        .set(ore)
        .multiplyScalar(0.65 + i * 0.12)
    })
    if (block.children.length === 7) {
      block.children[1].visible = !round.level
      ;(block.children[1] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>).material.color.set(
        0x86cc36,
      )
    }
    block.userData.ready = 0
  })
}
gate.onclick = () => {
  if (
    !(levels[round.level].toll ?? 0) ||
    !round.stopped ||
    round.cash < (levels[round.level].toll ?? 0) ||
    round.shot
  )
    return
  round.cash -= levels[round.level].toll ?? 0
  round.level++
  spawnZombie()
  round.distance = 0
  round.stopped = false
  gate.hidden = true
  paintBlocks()
  const next = levels[round.level]
  footer.innerText = next.name + ' • ' + next.price + ' zł za blok'
  refresh()
}

function refresh() {
  saveGame()
  gate.disabled = round.cash < (levels[round.level].toll ?? 0) || !!round.shot
  const balance =
    round.level +
    1 +
    '/' +
    levels.length +
    ' • ' +
    levels[round.level].name +
    ' ' +
    inventory[round.level] +
    ' • ' +
    round.cash.toLocaleString('pl-PL') +
    ' zł'
  status.style.whiteSpace = 'normal'
  status.style.width = '98%'
  status.innerText = balance + '\n🏹 ' + types[round.ammo]
  shop.querySelector('strong')!.innerText = balance
  const list = shop.querySelector('section')!
  list.replaceChildren()
  function offer(label: string, price: number, unavailable: boolean, action: () => void) {
    if (round.level >= expansionStart) price *= priceFactor
    const item = document.createElement('button')
    item.innerText = label + (price ? ' · ' + price + ' zł' : '')
    item.disabled = unavailable || round.cash < price
    item.onclick = () => {
      round.cash -= price
      action()
      refresh()
    }
    list.append(item)
  }
  if (inventory.filter(Boolean).length > 1) {
    offer('Sprzedaj wszystko', 0, false, () => {
      inventory.forEach((amount, i) => (round.cash += amount * levels[i].price))
      inventory.fill(0)
    })
  }
  levels.forEach(({ sale, price }, i) => {
    if (i !== round.level && !inventory[i]) return
    offer('Sprzedaj ' + sale + ' (' + inventory[i] + ') po ' + price + ' zł', 0, !inventory[i], () => {
      round.cash += inventory[i] * price
      inventory[i] = 0
    })
  })
  offer('⛏️ Kilof +1 siły i +1 blok (siła ' + round.power + ')', 10 * round.power, false, () => round.power++)
  if (round.level >= expansionStart) {
    offer('⛏️ Kilof +10', 10 * (10 * round.power + 45), false, () => (round.power += 10))
    offer('🏹 Łuk +10', 10 * (10 * round.damage + 45), false, () => (round.damage += 10))
  }
  offer('💚 Życie +1 (' + round.life + '/' + round.maxLife + ')', 15 * (round.maxLife - 1), false, () => {
    round.maxLife++
    round.life++
  })
  offer('🏹 Łuk +1 obrażenie', 10 * round.damage, false, () => round.damage++)
  offer('🏹 Łuk górnika +3', 2000, round.boughtBow, () => {
    round.damage += 3
    round.boughtBow = true
  })
  types.forEach((name, i) =>
    offer(name + (round.ammo === i ? ' ✓' : ''), owned.has(i) ? 0 : 5, round.ammo === i, () => {
      owned.add(i)
      round.ammo = i
    }),
  )
}
export { refresh, paintBlocks, gate }
