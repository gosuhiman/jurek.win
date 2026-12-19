import type { World } from '../types.ts'
// Wioska: tu zaczyna sie gra. W domkach wybierasz, do jakiego swiata sie teleportowac.
import { findSpot } from '../ground.ts'
import { addHouse } from '../props.ts'

export default {
  name: 'wioska',
  title: 'Wioska',
  sky: 0x87ceeb,
  ground: 0x4caf50,
  sign: 0xffffff,
  monsters: { normal: 5, big: 3, magic: 2, bomber: 1 },
  returnHouse: false, // z wioski nie trzeba wracac do wioski

  build(world: World) {
    for (let i = 0; i < 15; i++) {
      const spot = findSpot(world, 8, 6)
      if (spot) addHouse(world, spot.x, spot.z) // w srodku wybierasz swiat
    }
  },
}
