import { frostTime } from './winter.ts'
import * as T from 'three'
import { camera, scene, renderer } from './scene.ts'
import './characters.ts'
import { snowGeo, flakes, beam, warning } from './hazards.ts'
import { bot, bomb, monster } from './characters.ts'
import { round } from './round.ts'
import { fly } from './delivery.ts'
import { update } from './chase.ts'
import './input.ts'

const clock = new T.Timer()
renderer.setAnimationLoop((ms) => {
  clock.update()
  const dt = Math.min(0.05, clock.getDelta())
  if (round.state !== 'ready' && round.state !== 'end') {
    update(dt)
  }
  frostTime.value = ms * 0.001
  fly(dt)
  monster.visible = round.state === 'aim' && round.kind === 'monster'
  bomb.visible = round.state === 'aim' && round.kind === 'bomb'
  warning.visible = round.state === 'aim' && round.kind !== 'monster'
  warning.material.opacity = 0.45 + 0.21 * Math.sin(ms * 0.014)
  beam.visible = round.state === 'fire' && round.kind === 'laser'
  bot.position.y = 0.07 + 0.06 * Math.sin(ms * 0.004)
  for (let i = 1; i < flakes.length; i += 3) {
    flakes[i] -= dt * 2.7
    if (flakes[i] < 0) flakes[i] += 22
  }
  snowGeo.attributes.position.needsUpdate = true
  renderer.render(scene, camera)
})
