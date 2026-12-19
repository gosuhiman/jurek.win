import * as THREE from 'three'
import { ball, velocity } from './player.ts'
import { sun, camera } from './scene.ts'
import { RADIUS } from './materials.ts'
import { goToStart, ouch } from './progress.ts'
import { round } from './round.ts'
import { collideWalls, groundUnderBall, onGround } from './collision.ts'
import { keys } from './input.ts'

function steer(dt: number) {
  if (round.state === 'play') {
    const accel = 40 // im więcej, tym szybciej kulka się rozpędza
    if (keys.ArrowUp || keys.KeyW) velocity.z -= accel * dt
    if (keys.ArrowDown || keys.KeyS) velocity.z += accel * dt
    if (keys.ArrowLeft || keys.KeyA) velocity.x -= accel * dt
    if (keys.ArrowRight || keys.KeyD) velocity.x += accel * dt

    // PRZYCZEPNOŚĆ: kulka jedzie tam, gdzie każesz, a nie ślizga się w bok
    const ix = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0)
    const iz = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0)
    const grip = Math.min(1, 8 * dt)
    if (ix || iz) {
      const len = Math.hypot(ix, iz)
      const dx = ix / len,
        dz = iz / len // kierunek, w który chcesz jechać
      const along = velocity.x * dx + velocity.z * dz
      // zabieramy ruch "w bok" (prostopadły do strzałek)
      velocity.x -= (velocity.x - along * dx) * grip
      velocity.z -= (velocity.z - along * dz) * grip
    } else {
      // nic nie naciskasz — kulka szybciej hamuje
      velocity.x *= 1 - grip * 0.25
      velocity.z *= 1 - grip * 0.25
    }

    // Skok spacją (tylko gdy kulka jest na ziemi)
    if (keys.Space && onGround()) velocity.y = 8
  }
}
function accelerate(dt: number) {
  // Pochyły teren spycha kulkę w dół (w stronę niskiej strony)
  if (onGround()) {
    const e = 0.1
    const x = ball.position.x,
      z = ball.position.z
    const gx = (round.level.groundAt(x + e, z) - round.level.groundAt(x - e, z)) / (2 * e)
    const gz = (round.level.groundAt(x, z + e) - round.level.groundAt(x, z - e)) / (2 * e)
    if (Math.abs(gx) < 5 && Math.abs(gz) < 5) {
      velocity.x -= gx * 80 * dt
      velocity.z -= gz * 80 * dt
    }
  }

  // Grawitacja ciągnie kulkę w dół
  velocity.y -= 20 * dt

  // Tarcie tylko w poziomie
  velocity.x *= 0.98
  velocity.z *= 0.98

  // Największa prędkość (żeby kulka nie przelatywała przez ścianki)
  const MAX_SPEED = 30
  const flat = Math.hypot(velocity.x, velocity.z)
  if (flat > MAX_SPEED) {
    velocity.x *= MAX_SPEED / flat
    velocity.z *= MAX_SPEED / flat
  }

  ball.position.addScaledVector(velocity, dt)
}
function update(dt: number) {
  steer(dt)
  accelerate(dt)
  // Gumowa kulka: odbija się od ziemi
  const floor = groundUnderBall()
  if (ball.position.y < floor + RADIUS) {
    ball.position.y = floor + RADIUS
    if (velocity.y < -1.5) {
      velocity.y = -velocity.y * 0.7 // odbicie (traci trochę siły)
      ball.scale.set(1.15, 0.8, 1.15) // ściśnięcie jak guma
    } else {
      velocity.y = 0
    }
  }

  // Gumowa kulka odbija się też od ścianek toru
  collideWalls(ball.position, velocity, RADIUS)

  // Wpadła do dziury?
  if (ball.position.y < -4) {
    ouch('Wpadłeś do dziury! 🕳️ Wracasz na start!')
    return
  }

  // Zabezpieczenie: jeśli kulka "zgubi się" (zepsute liczby albo wypadnie daleko) — wraca na start
  if (
    !Number.isFinite(ball.position.x + ball.position.y + ball.position.z) ||
    !Number.isFinite(velocity.x + velocity.y + velocity.z) ||
    ball.position.distanceTo(round.level.startPos) > 300
  ) {
    goToStart()
  }

  animateBall(dt)
}
const restingScale = new THREE.Vector3(1, 1, 1)
const cameraTarget = new THREE.Vector3()
function animateBall(dt: number) {
  // Kulka wraca do okrągłego kształtu po ściśnięciu
  ball.scale.lerp(restingScale, 0.2)

  // Turlanie się kulki
  ball.rotation.x += (velocity.z * dt) / RADIUS
  ball.rotation.z -= (velocity.x * dt) / RADIUS

  // Kamera podąża za kulką
  camera.position.lerp(cameraTarget.set(0, 6, 10).add(ball.position), 0.1)
  camera.lookAt(ball.position)

  // Słońce świeci tam, gdzie jest kulka (żeby cienie zawsze były widoczne)
  sun.position.set(10, 20, 10).add(ball.position)
  sun.target.position.copy(ball.position)
}
export { update }
