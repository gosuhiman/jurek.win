import { roll } from './bodywork.ts'
import type * as C from 'cannon-es'
import * as T from 'three'
import { round } from './round.ts'
import { pieces, chassis, world } from './physics.ts'
import { rockets, prizes, burst } from './fireworks.ts'
import { crash } from './damage.ts'
import { jets, car } from './car.ts'
import { $, camera } from './scene.ts'
import { cars, main } from './garage.ts'
import { shadow } from './track.ts'
import { held } from './controls.ts'

function rebuild() {
  for (const pi of prizes) pi.visible = true
  for (const r of rockets) r.visible = true
  for (const p of pieces) {
    if (round.height < 8 && Math.hypot(round.px - p.start.x, round.pz - p.start.z) < 4.5) continue
    const b = p.body
    b.position.set(p.start.x, p.start.y, p.start.z)
    b.quaternion.set(0, 0, 0, 1)
    b.velocity.setZero()
    b.angularVelocity.setZero()
    b.aabbNeedsUpdate = true
    b.sleep()
    p.m.position.copy(p.start)
    p.m.quaternion.identity()
  }
}
function resetChassis() {
  chassis.position.set(round.px, round.height + 0.8, round.pz)
  chassis.velocity.setZero()
  chassis.quaternion.setFromEuler(0, -round.angle, 0)
  chassis.aabbNeedsUpdate = true
  grounded = true
}
let grounded = true,
  impactDelay = 0
function hop() {
  if (!grounded) return
  chassis.velocity.y = 14
  grounded = false
}
chassis.addEventListener('collide', (e: { body: C.Body; contact: C.ContactEquation }) => {
  const speed = Math.abs(e.contact.getImpactVelocityAlongNormal())
  if (speed > 16 && impactDelay <= 0) {
    crash(speed * (e.body.mass ? 0.4 : 1))
    impactDelay = 0.4
  }
})
function driveFree(dt: number) {
  const key = (a: string, b: string) => (held.has(a) || held.has(b) ? 1 : 0)
  const throttle = key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown')
  const steer = key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft')
  const max = cars[round.parkCar][1] * 2
  const count = Math.max(1, Math.ceil(dt * 120)),
    step = dt / count
  for (let k = 0; k < count; k++) {
    impactDelay -= step
    round.angle += steer * step * 1.95 * (throttle < 0 ? -1 : 1)
    const dx = Math.sin(round.angle),
      dz = -Math.cos(round.angle)
    chassis.quaternion.setFromEuler(0, -round.angle, 0)
    chassis.aabbNeedsUpdate = true
    const speed = chassis.velocity.x * dx + chassis.velocity.z * dz
    const desired = throttle * max * (throttle < 0 ? 0.55 : 1)
    const acceleration = throttle ? max * 1.6 : max * 2
    round.v = speed + T.MathUtils.clamp(desired - speed, -step * acceleration, step * acceleration)
    chassis.velocity.x = dx * round.v
    chassis.velocity.z = dz * round.v
    if (step > 0) world.step(step)
    grounded = world.contacts.some(
      (c) => (c.bi === chassis && c.ni.y < -0.6) || (c.bj === chassis && c.ni.y > 0.6),
    )
  }
  for (const p of pieces) {
    p.m.position.copy(p.body.position)
    p.m.quaternion.copy(p.body.quaternion)
  }
  const sx = Math.sin(round.angle),
    cz = Math.cos(round.angle)
  round.px = chassis.position.x
  round.pz = chassis.position.z
  round.height = Math.max(0, chassis.position.y - 0.8)
  round.v = chassis.velocity.x * sx - chassis.velocity.z * cz
  const pitch = grounded
    ? Math.atan2(chassis.velocity.y, Math.abs(round.v) + 1)
    : T.MathUtils.clamp(chassis.velocity.y * 0.019, -0.3, 0.3)
  roll(round.v * dt)
  car.position.set(round.px, round.height, round.pz)
  car.rotation.order = 'YXZ'
  car.rotation.set(pitch, -round.angle, -steer * 0.035)
  shadow.position.set(round.px, 0.05, round.pz)
  shadow.rotation.y = -round.angle
  burst(dt)
  round.showTime = Math.max(0, round.showTime - dt)
  const zoom = Math.min(1, round.showTime * 2, (1.6 - round.showTime) * 5)
  const back = 11 + zoom * 13
  camera.position.set(round.px - sx * back, 6.6 + round.height * 0.68 + zoom * 5, round.pz + cz * back)
  camera.lookAt(round.px + sx * 8, 1 + round.height * 0.62 + zoom * 4, round.pz - cz * 8)
  round.notice -= dt
  main.textContent =
    round.notice > 0
      ? 'Wgniecenie! R • napraw'
      : Math.abs(round.v) < 0.5
        ? 'E • wybierz auto　W • ruszaj'
        : ''
  $('b').textContent = 'Stan ' + Math.round(100 - round.damage * 100) + '%'
  $('output').textContent = cars[round.parkCar][0] + ' • B odbuduj'
  $('progress').value = round.goal * (1 - round.damage)
  $('strong').textContent = Math.round(Math.abs(round.v) * 3.6) + ' km/h'
  for (const jet of jets) jet.visible = round.v > 4
}
export { hop, rebuild, driveFree, resetChassis }
