import { camera, scene, renderer, followWithSun } from './render.ts'
import { hero, pulseEyes } from './models.ts'
import { advanceFrame } from './clock.ts'
import { keys, actor } from './actors.ts'
import { basketScreen, curtain, transition, treetops, team } from './screens.ts'
import { round } from './round.ts'
import { animateLava } from './layout.ts'
import { update } from './simulation.ts'
import './controls.ts'

let previous = performance.now()
document.addEventListener('visibilitychange', () => {
  keys.clear()
  previous = performance.now()
})
function frame(time: number) {
  if (round.basketMode && !transition.active) {
    previous = time
    return
  }
  advanceFrame((time - previous) / 1000, update)
  if (!transition.active && !round.basketMode)
    team.update(hero, round.costume, treetops.world.visible ? treetops.side : round.level, actor.state)
  animateLava(time)
  previous = time
  pulseEyes(time / 1000)
  followWithSun(hero.position)
  if (transition.onMap && round.worldMap) renderer.render(round.worldMap.scene, round.worldMap.camera)
  else renderer.render(scene, camera)
  if (!round.ready) {
    round.ready = true
    curtain.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 210 })
    basketScreen.dispatchEvent(new Event('ready'))
  }
}
// Draw the menu as soon as the models are available, even in a throttled tab.
frame(previous)
renderer.setAnimationLoop((time) => {
  try {
    frame(time)
  } catch (error) {
    renderer.setAnimationLoop(null)
    if (round.ready) basketScreen.dispatchEvent(new Event('stopped'))
    throw error
  }
})
