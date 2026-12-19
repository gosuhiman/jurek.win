import { resetClouds } from './clouds.ts'
import { keys, actor } from './actors.ts'
import { round } from './round.ts'
import { center, cloudTimer } from './course.ts'
import { ghosts } from './encounters.ts'

function reset(i: number) {
  actor.reset(round.yaw)
  cloudTimer.hidden = true
  resetClouds(round.course)
  for (const g of ghosts) g.near = 0
  round.s = i ? round.course[i].a + 1 : 0
  round.x = center(round.course[i])
  round.y = round.level === 'lava' && i === 0 ? 6 : 0
  round.speed = 0
  round.grounded = round.y === 0
  round.checkpoint = i
  round.won = false
  keys.clear()
}
export { reset }
