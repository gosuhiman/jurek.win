import * as T from 'three'
import { isArtMesh, prop } from './models.ts'
import { element } from './dom.ts'
import { loot, treeLoot } from './layout.ts'
import { round } from './round.ts'
import { effects } from './actors.ts'
import { isStage } from './levels.ts'

const guards: { pile: T.Object3D; body: T.Object3D; side: number }[] = []
function guardTreasure(pile: T.Object3D) {
  for (const side of [-1, 1]) {
    const body = prop(pile, 'Imp', side * 0.68, 0.53, 0.85)
    body.traverse((part) => {
      if (!isArtMesh(part) || !['Plum', 'Horn'].includes(part.material?.name)) return
      part.material = part.material.clone()
      part.material.color.set(part.material.name === 'Plum' ? 0x3c2061 : 0xffbd30)
    })
    guards.push({ pile, body, side })
  }
}
guardTreasure(loot)
guardTreasure(treeLoot)
const guardPosition = new T.Vector3()
function guardHit(dt: number, lastY: number) {
  round.protection = Math.max(0, round.protection - dt)
  for (const { body, pile, side } of guards) {
    if (!body.visible || !pile.visible || !pile.parent?.visible) continue
    body.position.x = side * (0.57 + 0.14 * Math.sin(round.motionTime * 3))
    body.getWorldPosition(guardPosition)
    if (Math.hypot(round.x - guardPosition.x, round.s + guardPosition.z) > 0.76) continue
    const top = guardPosition.y * 2
    if (lastY > top && round.y <= top && round.speed < 0) {
      effects.pop(body, 0xffad43)
      round.speed = 5
      round.y = top
      round.grounded = false
      return
    }
    if (round.grounded && round.protection === 0) {
      round.lives = Math.max(0, round.lives - 2)
      round.protection = 1.5
      return
    }
  }
}
function collectTreasure(pile: T.Object3D) {
  if (!pile.visible) return
  for (const guard of guards) {
    if (guard.pile !== pile || !guard.body.visible) continue
    const distance = pile === treeLoot ? 0.55 : 1.35
    effects.pop(guard.body, 0xffad43, guard.side * distance)
  }
  effects.treasure(pile.getWorldPosition(new T.Vector3()))
  pile.visible = false
  round.points += 5
  showPoints()
  treasure.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.2)', background: '#8f4900' },
      { transform: 'scale(1)' },
    ],
    { duration: 480, easing: 'ease-out' },
  )
}
const treasure = element('#treasure')
function showPoints() {
  treasure.textContent =
    'Skarby · ' +
    round.points +
    (round.points >= 5 && !round.boosted && !isStage(round.level) ? '   I → 10 ♥' : '')
}
export { collectTreasure, showPoints, guards, guardHit }
