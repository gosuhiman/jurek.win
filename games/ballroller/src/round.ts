import { type Level, type Hunt, type Boss } from './types.ts'

class RoundState {
  levelIndex = 0
  level!: Level
  messageTimer = 0
  raceTime = 0
  state: 'play' | 'question' = 'play'
  points = 0
  finishArmed = true
  hunt: Hunt | null = null
  boss: Boss | null = null
  helperCount = 0
}
const round = new RoundState()
export { round }
