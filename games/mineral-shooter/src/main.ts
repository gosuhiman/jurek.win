import { surfaces } from '../../../graphics/surfaces.ts'
import * as T from 'three'
import { camera, scene, renderer, logo, hero } from './scene.ts'
import { tick } from './simulation.ts'
import { shop, mine } from './mine.ts'
import './menu.ts'
import './input.ts'
const textureScene = surfaces(T, {
  base: 'rock',
  palette: {
    steel: [0x9293bb, 0xffc240, 0x8ddbef, 0x89b8de, 0xffb529, 0xffa914, 0xffc52a, 0xd5edff],
    skin: [0xffbd89, 0xe18052, 0x91dc49, 0x84cf43],
    oak: [0x75463b, 0x55293d, 0xb36a22],
    rubber: [0x232139],
    cloth: [0x423388, 0x179891],
    grass: [0x155361, 0x21736c, 0x389378, 0x86cc36],
    snow: [0xffffff],
  },
})

let previous = 0
renderer.setAnimationLoop((time) => {
  const t = time / 1000
  hero.rotation.y = t * 0.55
  logo.position.y = 25 + Math.sin(t * 2)
  if (mine.visible && !shop.open) tick(Math.min(0.1, t - previous))
  previous = t
  textureScene(scene)
  renderer.render(scene, camera)
})
