import { scene } from './render.ts'
import { makeCourses } from './courses.ts'

const layout = makeCourses(scene)
const {
  meadow,
  sky,
  tree,
  loot,
  treeLoot,
  door,
  alcove,
  hollow,
  fadeHouse,
  closedMeadow,
  routes,
  floors,
  select,
  animateLava,
} = layout
export {
  loot,
  treeLoot,
  routes,
  layout,
  select,
  sky,
  meadow,
  fadeHouse,
  hollow,
  door,
  tree,
  alcove,
  floors,
  closedMeadow,
  animateLava,
}
