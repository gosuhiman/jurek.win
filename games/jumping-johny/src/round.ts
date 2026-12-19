import { type LevelId } from './levels.ts'
import type { makeWorldMap } from './worldMap.ts'
import type * as T from 'three'
import { routes } from './layout.ts'
export const shotInterval = 20

class RoundState {
  refreshScene = false
  protection = 0
  points = 0
  boosted = false
  motionTime = 0
  level: LevelId = 'meadow'
  course = routes.meadow
  x = 0
  s = 0
  y = 0
  speed = 0
  checkpoint = 0
  grounded = true
  won = false
  untilShot = shotInterval
  hit = false
  lives = 3
  restartDelay = 0
  costume = 0
  worldMap: ReturnType<typeof makeWorldMap> | undefined
  yaw = 0
  selection: { model: T.Object3D; age: number } | null = null
  celebration: { age: number; next: LevelId | null; base: number } | null = null
  basketMode = false
  ready = false
}
const round = new RoundState()
export { round }
