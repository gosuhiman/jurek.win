import { sparks } from '../../../graphics/particles.ts'
import * as THREE from 'three'
import { showMessage, ball } from './player.ts'
import { ROCKET_COST, burnMaterial, rocketMaterial } from './materials.ts'
import { round } from './round.ts'
import { scene } from './scene.ts'

// Naciśnięcie B: rakieta leci z kulki w górę, prosto w bossa!
function fireRocket() {
  if (!round.boss) return
  if (round.points < ROCKET_COST) {
    showMessage(`Potrzebujesz ${ROCKET_COST} duszków na rakietę! (masz ${round.points}) 👻`, 1.5)
    return
  }
  round.points -= ROCKET_COST
  launchRocket(ball.position)
  showMessage('🚀 RAKIETA!', 1)
}

// Rakieta wylatuje z danego miejsca w górę, prosto w bossa
function launchRocket(from: THREE.Vector3) {
  if (!round.boss) return
  const mesh = new THREE.Group()
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1, 12), rocketMaterial)
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 0.5, 12),
    new THREE.MeshStandardMaterial({ color: 0xff2222 }),
  )
  nose.position.y = 0.75
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 12), burnMaterial)
  fire.position.y = -0.8
  fire.rotation.x = Math.PI
  const tail = sparks(THREE, 'lava', 26)
  tail.scale.set(0.4, 1.35, 0.4)
  fire.add(tail)
  mesh.add(body, nose, fire)
  mesh.position.copy(from).add(new THREE.Vector3(0, 1, 0))
  scene.add(mesh)
  round.boss.rockets.push({ mesh, speed: 10 })
}
export { launchRocket, fireRocket }
