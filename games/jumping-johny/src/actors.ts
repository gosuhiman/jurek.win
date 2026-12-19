import { mushrooms } from './woodland.ts'
import { hero, makeClearing, prop, dress } from './models.ts'
import { scene, camera } from './render.ts'
import { makeEffects } from './effects.ts'
import { makeAnimator } from './animation.ts'
import * as T from 'three'
import { clone as cloneRig } from 'three/addons/utils/SkeletonUtils.js'
import { element } from './dom.ts'
import { makePurpleHazards } from './purple.ts'
import { layout } from './layout.ts'

scene.add(hero)
const effects = makeEffects(scene, camera, hero)
const actor = makeAnimator(hero)
const preview = new T.Group()
const clearing = makeClearing()
mushrooms(clearing)
clearing.add(preview)
scene.add(clearing)
for (let i = 0; i < 4; i++) {
  const copy = cloneRig(hero)
  dress(copy, i)
  copy.position.x = (i - 1.5) * 1.95
  prop(clearing, 'Stump', copy.position.x, 0, 0).scale.set(0.53, 0.18, 0.53)
  copy.rotation.y = Math.PI
  preview.add(copy)
}
const menuActors = preview.children.map((copy, i) => makeAnimator(copy, i * 1.17))
const keys = new Set<string>()
const info = element('#info')
const hazards = makePurpleHazards(layout, effects)
export { effects, keys, actor, preview, hazards, clearing, info, menuActors }
