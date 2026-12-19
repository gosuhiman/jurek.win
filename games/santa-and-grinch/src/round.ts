class RoundState {
  points = 0
  lead = 0
  attack = 0
  kind = ''
  jump = 0
  target = 0
  hp = 3
  dodges = 0
  time = 0
  state = 'run'
}
const round = new RoundState()
export { round }
