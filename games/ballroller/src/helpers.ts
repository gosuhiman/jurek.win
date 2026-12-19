import * as THREE from 'three'
import { type Helper } from './types.ts'
import { scene } from './scene.ts'
import { round } from './round.ts'
import { ball, showMessage } from './player.ts'
import { launchRocket } from './rockets.ts'
import { ROCKET_COST, TILE } from './materials.ts'
import { inBossHole, collideWalls } from './collision.ts'

// ---------- POMOCNICY 🟢 ----------
// W czasie walki z bossem naciśnij cyfrę 2–9, a dostaniesz tyle kulek-pomocników.
// Pomocnicy jeżdżą za tobą, sami zbierają duszki, a jak zbiorą 5 — strzelają rakietą w bossa!
// Jak pomocnik zginie, wraca tam, gdzie jesteś ty.
const HELPER_RADIUS = 0.4
const helperMaterial = new THREE.MeshStandardMaterial({ color: 0x22dd55, emissive: 0x115522 })
const helperGeometry = new THREE.SphereGeometry(HELPER_RADIUS, 20, 20)
let helpers: Helper[] = [] // ile pomocników ma być (zostaje, nawet jak walka zaczyna się od nowa)

function setHelpers(count: number) {
  removeHelpers()
  round.helperCount = count
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(helperGeometry, helperMaterial)
    mesh.castShadow = true
    scene.add(mesh)
    const h = { mesh, vel: new THREE.Vector3(), ghosts: 0, dead: 0, slot: i }
    respawnHelper(h)
    helpers.push(h)
  }
}

function removeHelpers() {
  for (const h of helpers) scene.remove(h.mesh)
  helpers = []
}

function respawnHelper(h: Helper) {
  h.mesh.position.set(ball.position.x, HELPER_RADIUS, ball.position.z)
  h.vel.set(0, 0, 0)
  h.dead = 0
  h.mesh.visible = true
}

function updateHelpers(time: number, dt: number) {
  if (!round.boss) return
  for (const h of helpers) {
    // Zginął? Za sekundę wraca do ciebie
    if (h.dead > 0) {
      h.dead -= dt
      h.mesh.position.y -= 6 * dt // spada w dół
      if (h.dead <= 0) respawnHelper(h)
      continue
    }
    const p = h.mesh.position

    // Dokąd jechać? Do najbliższego duszka (jeśli jest blisko), a jak nie — obok ciebie
    let target = null
    let best = 10
    for (const g of round.level.ghosts) {
      if (!g.alive) continue
      const d = Math.hypot(g.mesh.position.x - p.x, g.mesh.position.z - p.z)
      if (d < best) {
        best = d
        target = g.mesh.position
      }
    }
    if (!target) {
      const a = (h.slot / helpers.length) * Math.PI * 2 + time * 0.5
      target = ball.position.clone().add(new THREE.Vector3(Math.cos(a) * 2.5, 0, Math.sin(a) * 2.5))
    }

    // Jedzie w stronę celu
    const dx = target.x - p.x,
      dz = target.z - p.z
    const len = Math.hypot(dx, dz) || 1
    h.vel.x += (dx / len) * 30 * dt
    h.vel.z += (dz / len) * 30 * dt
    h.vel.multiplyScalar(0.95)
    p.addScaledVector(h.vel, dt)
    collideWalls(p, h.vel, HELPER_RADIUS)
    const ground = inBossHole(p.x, p.z) ? -100 : round.level.groundAt(p.x, p.z)
    p.y = ground + HELPER_RADIUS
    h.mesh.rotation.x += (h.vel.z * dt) / HELPER_RADIUS
    h.mesh.rotation.z -= (h.vel.x * dt) / HELPER_RADIUS

    // Wpadł do dziury albo do lawy? Ginie i wraca do ciebie
    const inLava = round.level.lavaTiles.some(
      (l) => Math.abs(p.x - l.x) < TILE / 2 && Math.abs(p.z - l.z) < TILE / 2,
    )
    if (ground < -50 || inLava) {
      h.dead = 1
      p.y = 0
      continue
    }

    // Zbiera duszki, których dotknie
    for (const g of round.level.ghosts) {
      if (!g.alive || g.grow < 1) continue
      if (Math.hypot(g.mesh.position.x - p.x, g.mesh.position.z - p.z) < 0.8) {
        g.alive = false
        g.mesh.visible = false
        g.respawn = 5
        h.ghosts++
        if (h.ghosts >= ROCKET_COST) {
          h.ghosts -= ROCKET_COST
          launchRocket(p)
          showMessage('🟢🚀 Pomocnik strzela rakietą!', 1.2)
        }
      }
    }
  }
}
export { setHelpers, removeHelpers, updateHelpers }
