import { surfaces } from '../../../graphics/surfaces.ts'
import * as THREE from 'three'
import { loadLevel, checkFinish } from './progress.ts'
import { camera, scene, renderer } from './scene.ts'
import { message } from './player.ts'
import { round } from './round.ts'
import { updateHunt } from './hunt.ts'
import { updateGhosts, updateLava, updatePlates, updateLasers } from './hazards.ts'
import { updateEffects, updateBoss } from './boss.ts'
import { updateHelpers } from './helpers.ts'
import { update } from './movement.ts'
const textureScene = surfaces(THREE, {
  base: 'enamel',
  palette: {
    steel: [0xdd2222, 0xffffff, 0x111111],
    grass: [0x669787],
    rock: [0x444444],
    energy: [0xff2222, 0x550000],
    cloth: [0x9933ff],
  },
})

// ---------- START GRY ----------
loadLevel(0)
const clock = new THREE.Timer()

renderer.setAnimationLoop(() => {
  clock.update()
  const dt = Math.min(clock.getDelta(), 0.05)
  // Liczymy ruch w małych kroczkach, żeby szybka kulka nie przeleciała przez ściankę
  const steps = Math.ceil(dt / 0.016)
  for (let i = 0; i < steps; i++) update(dt / steps)
  if (round.state === 'play') {
    updateLasers(clock.getElapsed())
    updatePlates()
    updateBoss(clock.getElapsed(), dt)
    updateHelpers(clock.getElapsed(), dt)
    updateEffects(dt)
    updateLava(clock.getElapsed())
    updateGhosts(clock.getElapsed(), dt)
    updateHunt(clock.getElapsed(), dt, loadLevel)
    checkFinish()
    round.raceTime += dt
  }
  round.messageTimer -= dt
  if (round.messageTimer <= 0) message.textContent = ''
  textureScene(scene)
  renderer.render(scene, camera)
})

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
})
