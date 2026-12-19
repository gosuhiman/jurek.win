import type * as THREE from 'three'

class RoundState {
  halfWidth!: number
  level = 0
  cash = 0
  power = 1
  damage = 1
  ammo = 0
  maxHp = 8
  hp = this.maxHp
  effect = 0
  duration = 0
  travel = 0
  clock = 0
  shot: { target: THREE.Group; tool: THREE.Group; start: number; type: number } | null = null
  life = 2
  maxLife = 2
  boughtBow = false
  fired = false
  flight = 0
  stopped = false
  distance = 0
}
const round = new RoundState()
export { round }
