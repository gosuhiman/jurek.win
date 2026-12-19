class RoundState {
  distance = 0
  x = 0
  lane = 0
  hp = 3
  mode: 'ready' | 'race' | 'end' = 'ready'
  boostAt = -100
  now = 0
  jump = 0
  hit = 0
  level = 0
  unlocked = 0
  goal = 500
  showTime = 0
  free = false
  px = 0
  pz = 34
  angle = 0
  v = 0
  vy = 0
  height = 0
  damage = 0
  notice = 0
  parkCar = this.level
}
const round = new RoundState()
export { round }
