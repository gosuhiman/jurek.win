import { surfaces } from '../../../graphics/surfaces.ts'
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
const textureScene = surfaces(T, {
  base: 'enamel',
  palette: {
    rubber: [0x100e21, 0x17122d, 0x141622],
    steel: [0xbcc3d4, 0x8996b6, 0x323445, 0x06657a, 0x02c899, 0x03b899],
    glass: [0x21395a, 0x9cadbe],
    rock: [0x602857, 0x762850, 0x423958],
    energy: [0x4fffee, 0xff1746],
  },
})

const clock = new T.Timer()
renderer.setAnimationLoop(() => {
  clock.update()
  const elapsed = clock.getDelta()
  if (garage.open || picker.open) return
  round.now += elapsed
  update(Math.min(elapsed, 0.05))
  textureScene(round.free ? park : scene)
  renderer.render(round.free ? park : scene, camera)
})
