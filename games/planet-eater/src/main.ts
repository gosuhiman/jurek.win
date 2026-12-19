import { surfaces } from '../../../graphics/surfaces.ts'
import * as T from 'three'
import { reset, step } from './game.ts'
import { camera, scene, renderer, $ } from './scene.ts'
import { round } from './round.ts'
const textureScene = surfaces(T, {
  base: 'steel',
  palette: {
    rock: [0x997976, 0x745456],
    glass: [0x2884cc, 0x71ffe4, 0x4334ac],
    energy: [0xffbc36, 0x46bfff, 0xffdc48, 0xff4468, 0x58ffbc],
    ice: [0xbbfaff],
  },
})

reset()
const clock = new T.Timer()
renderer.setAnimationLoop(() => {
  clock.update()
  const dt = Math.min(0.05, clock.getDelta())
  if ((round.flashTime -= dt) <= 0) $('#flash').textContent = ''
  step(dt)
  textureScene(scene)
  renderer.render(scene, camera)
})
