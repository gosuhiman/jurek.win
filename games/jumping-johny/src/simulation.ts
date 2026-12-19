import type { Floor } from './courses.ts'
import { waveFlags, hero } from './models.ts'
import * as T from 'three'
import { camera } from './render.ts'
import { courses as courseSpecs, levels } from './levels.ts'
import { updateClouds } from './clouds.ts'
import { resolvePlatforms, fall, stride } from './platforms.ts'
import { effects, actor, hazards, menuActors, clearing, info } from './actors.ts'
import { round } from './round.ts'
import {
  enterGame,
  changeScreen,
  transition,
  curtain,
  finish,
  slide,
  startLevel,
  treetops,
  pressed,
  celebrate,
} from './screens.ts'
import { activeCourse, center, cloudTimer, moveBeams } from './course.ts'
import { warning, showLives, updateGhosts, updateLaser, target } from './encounters.ts'
import { treeLoot, fadeHouse, loot, hollow, door, tree, alcove, floors, closedMeadow } from './layout.ts'
import { reset } from './player.ts'
import { collectTreasure, guardHit } from './treasure.ts'

function update(dt: number) {
  if (round.basketMode && !transition.active) return
  if (transition.active) {
    transition.tick(dt)
    if (round.refreshScene) {
      round.refreshScene = false
      simulate(0)
    }
    curtain.style.opacity = String(transition.opacity)
    document.body.classList.toggle('travel', transition.onMap)
    if (transition.onMap) round.worldMap?.update(transition.mapTime, dt, camera.aspect)
    return
  }
  if (round.selection) {
    round.selection.age += dt
    const t = Math.min(1, round.selection.age / 0.55)
    const swing = Math.sin(t * Math.PI * 2)
    const turn = 2 * Math.PI * T.MathUtils.smoothstep(t, 0, 0.94)
    const heading = [0.32 * swing, turn, -0.56 * swing, -turn][round.costume]
    round.selection.model.position.y = [0.43, 0.34, 0.23, 0.55][round.costume] * 4 * t * (1 - t)
    menuActors[round.costume].move('win', 0, 0, 0, 0.14 * swing, Math.PI + heading)
    if (t === 1) changeScreen(enterGame)
  }
  simulate(dt)
  if (clearing.visible) {
    for (const mannequin of menuActors) mannequin.tick(dt)
  } else {
    waveFlags(dt, !!round.celebration)
    if (round.won) actor.move('win')
    else if (hazards.caught || round.restartDelay > 0) actor.move('ground')
    actor.tick(dt)
  }
  effects.tick(dt)
}
function simulate(dt: number) {
  if (clearing.visible) {
    camera.position.set(0, 2.1, Math.max(4.6, 8.5 / camera.aspect))
    camera.lookAt(0, 0.94, 0)
    return
  }
  if (round.celebration) return celebrate(dt)
  if (round.won) return
  if (round.hit) {
    updateLaser(dt)
    if (round.untilShot <= -0.3)
      changeScreen(() => {
        round.hit = target.visible = false
        reset(round.level === 'sky' ? Math.max(0, round.checkpoint - 1) : 0)
      })
    return
  }
  if (hazards.caught) {
    if (hazards.release(dt)) changeScreen(() => startLevel('sky'))
    return
  }
  if (slide.active) {
    if (slide.update(dt)) finish(courseSpecs[activeCourse()].next)
    return
  }
  if (round.restartDelay > 0) {
    round.restartDelay -= dt
    if (round.restartDelay > 0) return
    return changeScreen(() => startLevel(round.level))
  }
  movePlayer(dt)
}
function movePlayer(dt: number) {
  const right = pressed('ArrowRight', 'KeyD') - pressed('ArrowLeft', 'KeyA')
  const forward = pressed('ArrowUp', 'KeyW') - pressed('ArrowDown', 'KeyS')
  const dx = right * Math.cos(round.yaw) - forward * Math.sin(round.yaw)
  const ds = forward * Math.cos(round.yaw) + right * Math.sin(round.yaw)
  if (treetops.world.visible) {
    const result = treetops.update(dt, dx, ds, round.yaw)
    if (result === 'retryForest') changeScreen(() => startLevel('forest'))
    else if (result === 'finished') finish(levels[round.level].next)
    return
  }
  if (courseSpecs[activeCourse()].motion !== 'still') moveBeams(dt)
  const distance = stride(dt, dx, ds)
  round.x += dx * distance
  round.s += ds * distance
  const lastY = round.y
  ;({ y: round.y, vy: round.speed } = fall(round.y, round.speed, dt))
  const surfaces = round.level === 'meadow' && door.visible ? closedMeadow : floors[activeCourse()]
  const contact = resolvePlatforms(surfaces, round.x, round.s, lastY, round.y, round.speed)
  ;({ x: round.x, d: round.s, y: round.y, vy: round.speed } = contact)
  resolveLanding(dt, dx, ds, lastY, contact)
}
function resolveLanding(
  dt: number,
  dx: number,
  ds: number,
  lastY: number,
  contact: ReturnType<typeof resolvePlatforms<Floor>>,
) {
  const i = contact.floor?.i ?? -1
  const stone = contact.floor?.stone
  alcove.visible = round.level === 'lava' && round.x > 7 && round.s > 11
  const treeX = Math.abs(round.x - tree.position.x)
  const depth = round.s + tree.position.z
  const inTree =
    contact.floor?.tree || (round.level === 'meadow' && treeX <= 1.9 && depth >= -1.7 && depth <= 6.6)
  hollow.visible = inTree && depth > 1.7
  door.visible = !hollow.visible
  round.grounded = !!contact.floor
  if (round.level === 'meadow' || round.level === 'lava') guardHit(dt, lastY)
  if (round.grounded) {
    round.speed = 0
    round.checkpoint = inTree ? 2 : stone ? 0 : i >= 0 ? i : round.checkpoint
    if (round.lives > 0 && inTree && treeX < 0.95 && depth > 4.95) collectTreasure(treeLoot)
    if (
      round.lives > 0 &&
      stone &&
      loot.visible &&
      Math.hypot(round.x - loot.position.x, round.s + loot.position.z) < 0.65
    ) {
      collectTreasure(loot)
    }
    if (i === round.course.length - 1) {
      if (courseSpecs[activeCourse()].exit === 'slide') {
        round.grounded = target.visible = false
        cloudTimer.hidden = true
        warning.textContent = ''
        info.textContent = 'Zjeżdżamy!'
        return slide.begin(round.x, round.s)
      }
      hero.position.set(round.x, round.y, -round.s)
      return finish(courseSpecs[activeCourse()].next)
    }
  }
  if (!survives(dt, i, lastY)) return
  drawPlayer(dt, i, dx, ds, treeX, depth, inTree)
}
function survives(dt: number, i: number, lastY: number) {
  const remaining = updateClouds(round.course, round.grounded ? i : -1, dt)
  cloudTimer.hidden = remaining === undefined
  if (remaining !== undefined) cloudTimer.value = remaining
  if (remaining === 0) round.grounded = false
  if (round.level === 'purple') {
    const player = {
      x: round.x,
      s: round.s,
      y: round.y,
      speed: round.speed,
      lives: round.lives,
      grounded: round.grounded,
      checkpoint: round.checkpoint,
    }
    hazards.tick(dt, lastY, player)
    ;({ y: round.y, speed: round.speed, lives: round.lives, grounded: round.grounded } = player)
  }
  if (hazards.caught) {
    info.textContent = 'Macki! Wracasz do Nieba!'
    return
  }
  const struck = updateLaser(dt)
  if (struck) {
    info.textContent = 'Trafienie!'
    return
  }
  if (round.y < -5) {
    return changeScreen(() => reset(Math.max(0, round.checkpoint - courseSpecs[activeCourse()].setback)))
  }
  if (round.lives === 0 || updateGhosts(dt, lastY)) {
    showLives()
    warning.textContent = 'Spróbuj jeszcze raz!'
    round.restartDelay = 1
    return
  }
  return true
}
function drawPlayer(
  dt: number,
  i: number,
  dx: number,
  ds: number,
  treeX: number,
  depth: number,
  inTree: boolean,
) {
  hero.position.set(round.x, round.y, -round.s)
  const balance = round.grounded && i >= 0 ? -(round.x - center(round.course[i])) * 0.14 : 0
  actor.move(round.grounded ? 'ground' : 'air', dx, ds, round.speed, balance)
  camera.position.set(
    round.x + 5.3 * Math.sin(round.yaw),
    4.6 + Math.max(0, round.y) * 0.35,
    5.3 * Math.cos(round.yaw) - round.s,
  )
  camera.lookAt(
    round.x - 2.2 * Math.sin(round.yaw),
    0.25 + Math.max(0, round.y - 1.6) * 0.8,
    -round.s - 2.2 * Math.cos(round.yaw),
  )
  if (round.level === 'meadow') fadeHouse(dt, camera, hero, treeX, depth)
  if (round.level === 'purple' && hazards.countdown) {
    warning.textContent = 'Macki za ' + hazards.countdown + ' s!'
  }
  if (inTree && !warning.textContent)
    warning.textContent = treeLoot.visible ? 'Wejdź do pnia!' : 'Skarb zebrany!'
  if (round.protection > 0) warning.textContent = 'Strażnik! −2 ♥'
  const title = courseSpecs[activeCourse()].title
  info.textContent = round.won
    ? 'Brawo! Meta! 🏆'
    : round.y < -0.1
      ? 'Druga szansa!'
      : title + ' ' + round.checkpoint + ' / ' + (round.course.length - 2)
  if (!round.won && round.untilShot <= 3) {
    info.textContent =
      round.untilShot > 0
        ? 'Uciekaj! Laser za ' + Math.ceil(round.untilShot) + ' s'
        : round.hit
          ? round.level === 'sky'
            ? 'Chmurkę wstecz!'
            : 'Od początku poziomu!'
          : 'Udało się uniknąć lasera!'
  }
}
export { update }
