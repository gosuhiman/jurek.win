import { car, jets, scratches } from './car.ts'
import { round } from './round.ts'

const original = car.children.map(
  (m) => [m, m.position.clone(), m.rotation.clone(), m.scale.clone()] as const,
)
function dent(amount: number) {
  scratches.forEach((m, i) => (m.visible = amount > i / 15))
  for (const [m, p, r, s] of original) {
    if (m.type === 'Group') continue
    if (jets.some((jet) => jet === m)) continue
    m.position.copy(p)
    m.rotation.copy(r)
    m.scale.copy(s)
    if (p.y > 0.65) {
      m.position.y -= amount * (p.x > 0 ? 0.36 : 0.15)
      m.rotation.z -= amount * 0.14
      if (p.z > 1.8) m.position.z -= amount * 0.45
      if (s.z > 3) m.scale.z -= amount * 0.65
    }
  }
}
function crash(speed: number) {
  if (speed < 5) return
  round.damage = Math.min(1, round.damage + speed / 150)
  dent(round.damage)
  round.notice = 1.2
}
function repair() {
  round.damage = round.notice = 0
  dent(0)
}
export { repair, crash, dent }
