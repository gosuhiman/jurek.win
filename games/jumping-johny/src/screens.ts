import { scene, camera, shape, oval, box } from './render.ts'
import { makeTeam } from './team.ts'
import { jumpSpeed } from './platforms.ts'
import { hero, dress } from './models.ts'
import { makeTreetops } from './treetops.ts'
import { type StageId, type LevelId, courses as courseSpecs, isStage } from './levels.ts'
import { makeTransitions } from './transitions.ts'
import { element } from './dom.ts'
import { makeWorldMap } from './worldMap.ts'
import { makeSlide } from './slide.ts'
import * as T from 'three'
import { enableAudio } from './purple.ts'
import { keys, preview, hazards, clearing, effects, info, actor, menuActors } from './actors.ts'
import { round, shotInterval } from './round.ts'
import { collectTreasure, showPoints, guards } from './treasure.ts'
import { warning, hearts, ghosts, target, resetGhosts } from './encounters.ts'

import { cloudTimer } from './course.ts'
import { select, treeLoot, loot, routes, sky, meadow } from './layout.ts'
import { reset } from './player.ts'

const pressed = (a: string, b: string) => Number(keys.has(a) || keys.has(b) || team.held(a))
const team = makeTeam(scene, preview, jump)
function jump() {
  if (
    round.basketMode ||
    clearing.visible ||
    transition.active ||
    round.celebration ||
    slide.active ||
    round.won ||
    round.restartDelay ||
    hazards.caught ||
    round.hit
  )
    return
  if (treetops.world.visible) return treetops.jump()
  if (round.grounded) {
    round.speed = jumpSpeed
    round.grounded = false
  }
}
const treetops = makeTreetops({
  scene,
  box,
  oval,
  shape,
  hero,
  actor,
  camera,
  info,
  warning,
  team,
  effects,
  award: collectTreasure,
  changeScreen,
})
function startTreetops(atHoney = false, stage: StageId = 'forest') {
  resetStage(stage)
  for (const g of ghosts) g.body.visible = false
  hearts.hidden = true
  treetops.start(atHoney, stage)
  showPoints()
}
const transition = makeTransitions()
const curtain = element('#curtain')
function changeScreen(change: () => void, journey?: () => void) {
  keys.clear()
  team.suspend()
  transition.start(() => {
    change()
    round.refreshScene = !round.basketMode
  }, journey)
}
function advance(next: LevelId) {
  changeScreen(
    () => startLevel(next),
    () => {
      round.worldMap ??= makeWorldMap()
      round.worldMap.begin(round.level, next, round.costume)
    },
  )
}
function resetStage(id: LevelId) {
  effects.clear()
  round.celebration = null
  round.level = id
  select(id)
  treetops.world.visible = false
  slide.cancel()
  round.won = target.visible = round.hit = false
  hazards.reset()
  keys.clear()
  cloudTimer.hidden = true
  warning.textContent = ''
  round.restartDelay = round.yaw = round.motionTime = round.protection = 0
  round.untilShot = shotInterval
}
function startLevel(id: LevelId) {
  if (isStage(id)) return startTreetops(false, id)
  resetStage(id)
  round.course = routes[id]
  const spec = courseSpecs[id]
  round.boosted = false
  if (id === 'lava') loot.visible = true
  if (id === 'meadow') treeLoot.visible = true
  for (const guard of guards) guard.body.visible = true
  showPoints()
  hearts.hidden = false
  scene.background.set(spec.background)
  scene.fog.color.set(spec.fog)
  resetGhosts()
  reset(0)
}
const slide = makeSlide({ sky, shape, hero, actor, camera, info, pressed })
const pick = element('#pick')
function finish(next: LevelId | null) {
  effects.confetti()
  round.celebration = { age: 0, next, base: hero.position.y }
  keys.clear()
  target.visible = false
  hazards.hide()
  cloudTimer.hidden = true
  warning.textContent = ''
  info.textContent = 'Brawo! Meta! 🏆'
}
function celebrate(dt: number) {
  if (!round.celebration) return
  round.celebration.age += dt
  const t = round.celebration.age / 1.05
  const jump = T.MathUtils.clamp((t - 0.12) / 0.65, 0, 1)
  hero.position.y = round.celebration.base + 2.9 * jump * (1 - jump)
  const facing = Math.atan2(hero.position.x - camera.position.x, hero.position.z - camera.position.z)
  actor.move('win', 0, 0, 0, 0.12 * Math.sin(t * 2 * Math.PI), facing)
  if (t < 1) return
  const next = round.celebration.next
  round.celebration = null
  if (next) advance(next)
  else round.won = true
}
function newGame() {
  if (round.selection) resetPreview()
  team.leave()
  round.points = 0
  loot.visible = true
  startLevel('meadow')
  pick.hidden = false
  clearing.visible = true
  meadow.visible = false
  for (const g of ghosts) g.body.visible = false
  hero.visible = false
  hero.position.set(-0.98, 0, 0)
  hero.rotation.set(0, Math.PI, 0)
}
function chooseHero(index: number) {
  if (round.selection || transition.active) return
  round.costume = index
  pick.hidden = true
  keys.clear()
  enableAudio()
  const model = preview.children[index]
  round.selection = { model, age: 0 }
  effects.sparkle(model.position.clone(), [0xff8a30, 0xff86bf, 0xff4933, 0x39cfff][index], 0.92)
}
function resetPreview() {
  if (!round.selection) return
  round.selection.model.position.y = 0
  menuActors[round.costume].reset(Math.PI)
  round.selection = null
}
function enterGame() {
  resetPreview()
  effects.clear()
  clearing.visible = false
  meadow.visible = true
  resetGhosts()
  hero.visible = true
  dress(hero, round.costume)
  actor.reset()
}
const basketScreen = element('#loading')
export {
  treetops,
  slide,
  transition,
  chooseHero,
  newGame,
  jump,
  startTreetops,
  changeScreen,
  startLevel,
  team,
  enterGame,
  pick,
  basketScreen,
  curtain,
  finish,
  pressed,
  celebrate,
}
