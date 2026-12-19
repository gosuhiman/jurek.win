import * as T from 'three'
import { camera, scene, renderer } from './scene.ts'
import './car.ts'
import './track.ts'
import { park } from './park.ts'
import { round } from './round.ts'
import { update } from './race.ts'
import { picker } from './modes.ts'
import { garage } from './garage.ts'
import './input.ts'

const clock = new T.Timer()
renderer.setAnimationLoop(() => {
  clock.update()
  const elapsed = clock.getDelta()
  if (garage.open || picker.open) return
  round.now += elapsed
  update(Math.min(elapsed, 0.05))
  renderer.render(round.free ? park : scene, camera)
})
