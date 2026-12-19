import * as THREE from 'three'
import { type HuntShot } from './types.ts'
import { CAUGHT_GO_BACK_TO } from './levels.ts'
import { round } from './round.ts'
import { scene } from './scene.ts'
import { ball, showMessage } from './player.ts'
import { hunterMaterial, makeGhost, HUNT_TIME, RADIUS, beamMaterial } from './materials.ts'

// ---------- POLOWANIE: źli duszki z góry strzelają w ciebie laserami ----------
// forever = true: polowanie nigdy się nie kończy (poziom z dezintegracją)
function startHunt(forever = false) {
  round.hunt = { time: forever ? Infinity : HUNT_TIME, forever, hunters: [], shots: [], nextShot: 3 }
  for (let i = 0; i < 3; i++) {
    const h = makeGhost(hunterMaterial, 2.5)
    h.position.copy(ball.position).add(new THREE.Vector3(0, 15, 0))
    scene.add(h)
    round.hunt.hunters.push(h)
  }
}

function removeShot(s: HuntShot) {
  scene.remove(s.ring)
  s.ring.geometry.dispose()
  if (s.beam) {
    scene.remove(s.beam)
    s.beam.geometry.dispose()
  }
}

function endHunt() {
  if (!round.hunt) return
  for (const h of round.hunt.hunters) scene.remove(h)
  for (const s of round.hunt.shots) removeShot(s)
  round.hunt = null
  document.getElementById('hunt')!.textContent = ''
}

function updateHunt(time: number, dt: number, loadLevel: (index: number) => void) {
  if (!round.hunt) return
  round.hunt.time -= dt
  document.getElementById('hunt')!.textContent = round.hunt.forever
    ? '⚡ DEZINTEGRACJA! ⚡'
    : `🚨 UCIEKAJ! ${Math.ceil(round.hunt.time)} s`

  // Źli duszki latają w kółko nad kulką
  round.hunt.hunters.forEach((h, i) => {
    const a = time * 1.2 + i * 2.1
    const target = ball.position.clone().add(new THREE.Vector3(Math.cos(a) * 6, 7, Math.sin(a) * 6))
    h.position.lerp(target, 0.05)
  })

  // Co chwilę któryś celuje: najpierw czerwone kółko na ziemi (ostrzeżenie), potem strzał
  round.hunt.nextShot -= dt
  if (round.hunt.nextShot <= 0) {
    round.hunt.nextShot = round.boss ? 1.6 : 1.1 // przy bossie trochę rzadziej, bo boss też strzela
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.3, 24), beamMaterial)
    ring.rotation.x = -Math.PI / 2
    ring.position.set(ball.position.x, 0.05, ball.position.z)
    scene.add(ring)
    const hunter = round.hunt.hunters[Math.floor(Math.random() * round.hunt.hunters.length)]
    round.hunt.shots.push({ ring, hunter, timer: 0.9, beam: null })
  }

  for (const s of round.hunt.shots.slice()) {
    s.timer -= dt
    if (!s.beam && s.timer <= 0) {
      // STRZAŁ! Laser z duszka w kółko na ziemi
      const from = s.hunter.position.clone()
      const to = s.ring.position.clone()
      s.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, from.distanceTo(to), 8), beamMaterial)
      s.beam.position.copy(from).lerp(to, 0.5)
      s.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())
      scene.add(s.beam)
      const dist = Math.hypot(ball.position.x - to.x, ball.position.z - to.z)
      if (dist < 1.3 + RADIUS && ball.position.y < 2) {
        // Złapały cię — wracasz do poziomu 1 (albo innego, jeśli tak jest ustawione w levels.ts)
        const backTo = CAUGHT_GO_BACK_TO[round.levelIndex + 1] ?? 1
        loadLevel(backTo - 1)
        showMessage(`👻 Złapały cię! Wracasz do poziomu ${backTo}!`, 3)
        return
      }
    }
    if (s.timer < -0.25) {
      removeShot(s)
      round.hunt.shots.splice(round.hunt.shots.indexOf(s), 1)
    }
  }

  if (round.hunt.time <= 0) {
    endHunt()
    showMessage('🎉 Uciekłeś! Zbierz więcej duszków!', 3)
  }
}
export { startHunt, endHunt, updateHunt }
