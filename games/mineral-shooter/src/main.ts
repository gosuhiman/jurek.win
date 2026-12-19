import { camera, scene, renderer, logo, hero } from './scene.ts'
import { tick } from './simulation.ts'
import { shop, mine } from './mine.ts'
import './menu.ts'
import './input.ts'

let previous = 0
renderer.setAnimationLoop((time) => {
  const t = time / 1000
  hero.rotation.y = t * 0.55
  logo.position.y = 25 + Math.sin(t * 2)
  if (mine.visible && !shop.open) tick(Math.min(0.1, t - previous))
  previous = t
  renderer.render(scene, camera)
})
