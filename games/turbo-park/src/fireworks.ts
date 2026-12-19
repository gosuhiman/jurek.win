import * as T from 'three'
import { part } from './scene.ts'
import { park, ball, barrel, palette } from './park.ts'
import { box, rigid } from './physics.ts'
import { round } from './round.ts'

const prizes: T.Group[] = [],
  confetti: ReturnType<typeof part>[] = []
for (let i = 0; i < 8; i++) {
  const a = (i * Math.PI) / 4,
    x = Math.round(Math.cos(a) * 205),
    z = Math.round(Math.sin(a) * 205)
  const floors = 4 + (i % 4)
  const h = floors * 4
  part(park, 0x35336f, x, h / 2, z, 19, h, 18)
  rigid(box(19, h, 18), x, h / 2, z)
  for (let f = 0; f < floors; f++) {
    part(park, 0xffcb71, x, f * 4 + 2, z, 19.1, 1.9, 18.1, true)
    part(park, 0x786ba3, x, f * 4 + 4, z, 20, 0.32, 19)
  }
  for (let j = -2; j <= 2; j++) {
    part(park, 0x413164, x + j * 4, h / 2, z, 0.49, h, 18.25)
    part(park, 0x413164, x, h / 2, z + j * 4, 19.26, h, 0.49)
  }
}
for (const side of [-1, 1])
  for (let i = -5; i <= 5; i++)
    for (const axis of [0, 1]) {
      const pi = new T.Group()
      pi.position.set(axis ? side * 220 : i * 40, 2.4, axis ? i * 40 : side * 220)
      park.add(pi)
      for (let j = -3; j <= 3; j++) {
        const r = Math.sqrt(17 - j * j)
        part(pi, palette[(j + 3) & 3], 0, j * 0.63, 0, r, 0.68, r, true, barrel)
      }
      part(pi, 0xff5d92, 0, 2.9, 0, 1, 1, 1, true, ball)
      prizes.push(pi)
    }
const rockets: T.Group[] = [],
  shots: ReturnType<typeof part>[] = []
function rocket(x: number, z: number) {
  const r = new T.Group()
  r.position.set(x, 0, z)
  park.add(r)
  part(r, 0xff315e, 0, 1.7, 0, 1, 3, 1, true, barrel)
  part(r, 0xffdf46, 0, 3.8, 0, 1, 1.6, 1, true, new T.ConeGeometry(1, 1, 12))
  for (const y of [1, 2.4]) part(r, whiteSpark, 0, y, 0, 1.04, 0.45, 1.04, true, barrel)
  rockets.push(r)
}
const whiteSpark = 0xfff6cc
for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) rocket(i * 54 + 12, j * 54 + 22)
function launch(x: number, z: number) {
  round.showTime = 1.6
  const m = part(park, 0xffeb78, x, 1, z, 0.35, 2.8, 0.35, true)
  shots.push(m)
}
function spark(x: number, y: number, z: number, color: number, velocity: T.Vector3, candy = false) {
  const m = part(park, color, x, y, z, 0.64, 0.48, 0.48, true, ball)
  if (candy)
    for (const side of [-1, 1]) {
      part(m, whiteSpark, side * 0.69, 0, 0, 0.39, 0.69, 0.78, true).rotation.z = 0.76
    }
  m.userData.vel = velocity
  confetti.push(m)
}
function burst(dt: number) {
  for (const r of rockets) {
    if (
      !r.visible ||
      round.height > 4.5 ||
      Math.hypot(round.px - r.position.x, round.pz - r.position.z) > 2.7
    )
      continue
    r.visible = false
    launch(r.position.x, r.position.z)
  }
  for (let i = shots.length - 1; i >= 0; i--) {
    const m = shots[i]
    m.position.y += dt * 28
    if (m.position.y < 12) continue
    const color = palette[Math.floor(Math.random() * 4)]
    for (let n = 0; n < 48; n++) {
      const velocity = new T.Vector3().randomDirection().multiplyScalar(8 + Math.random() * 12)
      spark(m.position.x, m.position.y, m.position.z, n % 4 ? color : whiteSpark, velocity)
    }
    park.remove(m)
    m.material.dispose()
    shots.splice(i, 1)
  }
  for (const pi of prizes) {
    if (
      !pi.visible ||
      round.height > 4.6 ||
      Math.hypot(round.px - pi.position.x, round.pz - pi.position.z) > 4
    )
      continue
    pi.visible = false
    for (const side of [-1, 0, 1]) {
      const ahead = 18 + Math.abs(round.v) * 0.5
      launch(
        round.px + Math.sin(round.angle) * ahead + side * 11 * Math.cos(round.angle),
        round.pz - Math.cos(round.angle) * ahead + side * 11 * Math.sin(round.angle),
      )
    }
    for (let i = 0; i < 44; i++) {
      spark(
        pi.position.x,
        2.4,
        pi.position.z,
        palette[i % 4],
        new T.Vector3(Math.random() * 22 - 11, 6 + Math.random() * 13, Math.random() * 22 - 11),
        true,
      )
    }
  }
  for (let i = confetti.length - 1; i >= 0; i--) {
    const m = confetti[i]
    m.userData.vel.y -= 20 * dt
    m.position.addScaledVector(m.userData.vel, dt)
    m.rotation.z += dt * 8
    if (m.position.y < 0) {
      park.remove(m)
      m.traverse((piece) => {
        if (piece instanceof T.Mesh) piece.material.dispose()
      })
      confetti.splice(i, 1)
    }
  }
}
export { rockets, prizes, burst }
