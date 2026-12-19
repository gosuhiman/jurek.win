import { surfaces } from '../../../graphics/surfaces.ts'
import { tide } from './landscape.ts'
// Start gry i glowna petla. Ten plik tylko laczy pozostale pliki w calosc:
//   engine.ts    - scena, kamera, swiatlo          state.ts   - stan gry (serca, rzeczy, swiat)
//   hero.ts      - bohater                         health.ts  - serca bohatera
//   monsters/    - potwory i ich rodzaje           worlds/    - opisy swiatow
//   world.ts     - budowanie i zmiana swiata       props.ts   - rzeczy na mapie
//   turrets.ts, chests.ts, pickups.ts, spawners.ts, projectiles.ts, guide.ts - mechaniki
//   rewards.ts   - nagrody za potwory              rewind.ts  - powrot po przegranej
//   hud.ts       - napisy na ekranie               input.ts, menu.ts - klawisze i menu
import * as THREE from 'three'
import { scene, camera, renderer, followWithCamera } from './engine.ts'
import { game } from './state.ts'
import { player, updateHero, showBubble } from './hero.ts'
import { updateCalm, updateShield } from './health.ts'
import { showHint, showPower, showHearts, currentMessage } from './hud.ts'
import { updateMonsters } from './monsters/monsters.ts'
import { updateBombs, updateBullets } from './projectiles.ts'
import { updateTurrets, updateTurretWait } from './turrets.ts'
import { updatePickups, updateKey } from './pickups.ts'
import { updateSpawners } from './spawners.ts'
import { updateGuide } from './guide.ts'
import { updatePyramids } from './props.ts'
import { findNearChest } from './chests.ts'
import { findNearDoor, goToWorld, updateRespawn } from './world.ts'
import { rememberPlace } from './rewind.ts'
import { WORLDS, START_WORLD } from './worlds/index.ts'
import './rewards.ts'
import './input.ts'
const textureScene = surfaces(THREE, {
  base: 'voxel',
  palette: {
    oak: [0x854124, 0x5d4037, 0x704739, 0x4a2f1a],
    glass: [0x81d4fa],
    brick: [0x874936, 0xf5deb3, 0xffe082, 0xffab91, 0xb3e5fc, 0xe1bee7],
    steel: [0x68505b, 0x1c1c1c],
    cloth: [0x2255cc, 0xff3b30],
  },
})

// Napis na dole ekranu: wazna wiadomosc albo podpowiedz, co nacisnac
function updateHints(dt: number) {
  const message = currentMessage(dt)
  const door = findNearDoor()
  if (message) {
    showHint(message)
  } else if (door) {
    showHint(
      door.locked
        ? game.hasKey
          ? 'Naciśnij T, żeby iść do bossa'
          : 'Czarny domek jest zamknięty. Potrzebny jest klucz!'
        : door.target
          ? 'Naciśnij T, żeby wrócić do świata: ' + WORLDS[door.target].title
          : 'Naciśnij T, żeby wejść do domku',
    )
  } else if (findNearChest()) {
    showHint('Naciśnij lewy klawisz myszki, żeby otworzyć skrzynię')
  } else {
    showHint('')
  }
}

// Jeden krok gry. dt = ile sekund minelo od poprzedniego kroku.
export function update(dt: number) {
  if (game.menuOpen) return // w domku gra czeka

  rememberPlace(dt)
  updateTurretWait(dt)
  updateHero(dt)
  updateCalm(dt)
  updateShield(dt)
  showBubble()
  updatePyramids()
  updatePickups(dt)
  updateKey(dt)
  updateGuide(dt)
  updateSpawners(dt)
  updateTurrets(dt)
  updateMonsters(dt)
  updateRespawn(dt)
  updateBombs(dt)
  updateBullets(dt)
  updateHints(dt)
  followWithCamera(player.position)
}

goToWorld(START_WORLD)
game.safeTimer = 0
showHearts()
showPower()

const clock = new THREE.Timer()
renderer.setAnimationLoop(() => {
  clock.update()
  const dt = Math.min(clock.getDelta(), 0.05)
  update(dt)
  tide.value = performance.now() / 1000
  textureScene(scene)
  renderer.render(scene, camera)
})
