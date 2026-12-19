import * as T from 'three'
import { reset, step } from './game.ts'
import { camera, scene, renderer, $ } from './scene.ts'
import { round } from './round.ts'

reset()
const clock = new T.Timer()
renderer.setAnimationLoop(() => {
  clock.update()
  const dt = Math.min(0.05, clock.getDelta())
  if ((round.flashTime -= dt) <= 0) $('#flash').textContent = ''
  step(dt)
  renderer.render(scene, camera)
})
