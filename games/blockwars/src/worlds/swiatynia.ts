import type { World } from '../types.ts'
// Swiatynia Smierci: kolumny i portale, z ktorych wychodza potwory. Przy kazdym portalu stoi skrzynia.
import { findSpot } from '../ground.ts'
import { addPillar } from '../props.ts'
import { addChest } from '../chests.ts'
import { addSpawner } from '../spawners.ts'

const SPAWNER_COUNT = 5 // ile respawnow jest w swiatyni

export default {
  name: 'swiatynia',
  title: 'Świątynia Śmierci',
  emoji: '💀',
  travelKey: 'KeyG',
  sky: 0x1a0b1f,
  ground: 0x3a3340,
  sign: 0x221831,
  monsters: { normal: 3, big: 3, magic: 2, bomber: 1 },

  build(world: World) {
    for (let i = 0; i < 40; i++) {
      const spot = findSpot(world, 6, 4)
      if (spot) addPillar(world, spot.x, spot.z)
    }
    for (let i = 0; i < SPAWNER_COUNT; i++) {
      const spot = findSpot(world, 15, 7, 12)
      if (spot) {
        addSpawner(world, spot.x, spot.z)
        addChest(world, spot.x + 3.4, spot.z, 'diamond') // skrzynia stoi obok respawnu
      }
    }
  },
}
