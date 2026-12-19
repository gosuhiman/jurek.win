import * as T from 'three'
import type { World } from '../types.ts'
// Wioska: tu zaczyna sie gra. W domkach wybierasz, do jakiego swiata sie teleportowac.
import { findSpot } from '../ground.ts'
import { addHouse } from '../props.ts'

function wildflowers(world: World) {
  const count = 750
  const shoots = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ name: 'Turf' }),
    count * 4,
  )
  const matrix = new T.Matrix4()
  for (let i = 0; i < count; i++) {
    const x = ((i * 17.784) % 108) - 54,
      z = ((i * i * 3.371) % 108) - 54
    const h = 0.16 + (i % 6) * 0.035
    for (let j = 0; j < 3; j++) {
      const y = j === 1 ? h : h * 0.54
      shoots.setMatrixAt(
        i * 4 + j,
        matrix.makeScale(0.062, y, 0.067).setPosition(x + 0.09 * (j - 1), y / 2, z + 0.05 * j),
      )
      shoots.setColorAt(i * 4 + j, new T.Color([0x519439, 0x89c842, 0x37782a][j]))
    }
    shoots.setMatrixAt(i * 4 + 3, matrix.makeScale(0.14, 0.1, 0.14).setPosition(x, h, z + 0.05))
    shoots.setColorAt(i * 4 + 3, new T.Color([0xffcc37, 0xff6582, 0xffffef, 0x93d749, 0x79cb38][i % 5]))
  }
  world.group.add(shoots)
}

// Beyond the playable square, build a skyline in the same blocks as the village.
function skyline(world: World) {
  const count = 32
  const ridge = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ name: 'Stone' }),
    4 * count * 6,
  )
  let idx = 0
  function block(x: number, y: number, z: number, w: number, h: number, d: number, tint: number) {
    ridge.setMatrixAt(idx, new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z))
    ridge.setColorAt(idx++, new T.Color(tint))
  }
  for (const side of [-1, 1])
    for (const axis of [0, 1])
      for (let i = 0; i < count; i++) {
        const k = i + axis * 4 + side * 7
        const x = axis ? side * 77 : i * 5 - 78,
          z = axis ? i * 5 - 78 : side * 77
        const height = 7 + Math.round(Math.sin(k * 0.54) * 4 + Math.sin(k * 1.6) * 2)
        block(x, height * 0.5 - 2, z, 7, height + 4, 7, 0x538998)
        block(x, height + 0.5, z, 7.2, 1.1, 7.2, 0x96ca85)
        const tx = x * 0.812,
          tz = z * 0.812
        block(tx, 1.5, tz, 1, 3, 1, 0x795350)
        block(tx, 3, tz, 4, 2, 4, 0x34765e)
        block(tx, 4.7, tz, 3, 1.5, 3, 0x4c9762)
        block(tx, 6, tz, 1.5, 1.2, 1.5, 0x80b950)
      }
  world.group.add(ridge)
}

export default {
  name: 'wioska',
  title: 'Wioska',
  sky: 0x87ceeb,
  ground: 0x4caf50,
  sign: 0xffffff,
  monsters: { normal: 5, big: 3, magic: 2, bomber: 1 },
  returnHouse: false, // z wioski nie trzeba wracac do wioski

  build(world: World) {
    skyline(world)
    wildflowers(world)
    for (let i = 0; i < 15; i++) {
      const spot = findSpot(world, 8, 6)
      if (spot) addHouse(world, spot.x, spot.z) // w srodku wybierasz swiat
    }
  },
}
