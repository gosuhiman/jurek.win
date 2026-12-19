import * as THREE from 'three'
import { round } from './round.ts'
import { TILE, WALL_T, RADIUS } from './materials.ts'
import { ball } from './player.ts'

// Czy w tym miejscu boss zniszczył ziemię?
function inBossHole(x: number, z: number) {
  return !!round.boss && round.boss.holes.some((h) => Math.hypot(x - h.x, z - h.z) < h.radius)
}

// ---------- ODBIJANIE OD ŚCIANEK (dla twojej kulki i pomocników) ----------
const closestPoint = new THREE.Vector3()
function collideWalls(pos: THREE.Vector3, vel: THREE.Vector3, radius: number) {
  for (const box of round.level.walls) {
    box.clampPoint(pos, closestPoint)
    const push = pos.clone().sub(closestPoint)
    const dist = push.length()
    if (dist > 0 && dist < radius) {
      const normal = push.divideScalar(dist)
      pos.addScaledVector(normal, radius - dist)
      const speed = vel.dot(normal)
      if (speed < 0) vel.addScaledVector(normal, -speed * 1.7) // odbicie
    }
  }

  // Okrągłe ścianki na zakrętach
  const arcLimit = TILE - WALL_T / 2 - radius
  for (const a of round.level.arcs) {
    const dx = pos.x - a.ix
    const dz = pos.z - a.iz
    if (dx * a.dirX < 0 || dz * a.dirZ < 0) continue // kulka nie jest w tym zakręcie
    const d = Math.hypot(dx, dz)
    if (d > arcLimit && d < TILE + 3) {
      const nx = -dx / d,
        nz = -dz / d // kierunek do środka zakrętu
      pos.x += nx * (d - arcLimit)
      pos.z += nz * (d - arcLimit)
      const speed = vel.x * nx + vel.z * nz
      if (speed < 0) {
        vel.x -= nx * speed * 1.7 // odbicie
        vel.z -= nz * speed * 1.7
      }
    }
  }
}

// ---------- RUCH KULKI ----------
// Wysokość ziemi pod kulką. Jak kulka już wpada do dziury, to ziemi pod nią nie ma.
function groundUnderBall() {
  if (ball.position.y < -0.3) return -100
  if (inBossHole(ball.position.x, ball.position.z)) return -100 // boss zniszczył tu ziemię!
  return round.level.groundAt(ball.position.x, ball.position.z)
}
function onGround() {
  return ball.position.y <= groundUnderBall() + RADIUS + 0.05
}
export { inBossHole, collideWalls, groundUnderBall, onGround }
