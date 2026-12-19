import * as T from 'three'
import { group, gold, part, red, sphere, white, cone } from './scene.ts'
import { drive } from './navigation.ts'

const sleigh = group(0, 0, 0)
for (const s of [-1, 1]) {
  part(sleigh, gold, s * 0.76, 0.2, 0, 0.14, 0.15, 2.75)
  const curl = new T.TorusGeometry(0.35, 0.075, 8, 18, Math.PI)
  part(sleigh, gold, s * 0.76, 0.55, -1.37, 1, 1, 1, curl).rotation.set(Math.PI / 2, Math.PI / 2, 0, 'YXZ')
  for (const z of [-0.8, 0, 0.8]) part(sleigh, gold, s * 0.925, 0.67, z, 0.09, 0.16, 0.16, sphere)
  part(sleigh, red, s * 0.84, 0.65, 0, 0.16, 0.68, 2.3)
  part(sleigh, gold, s * 0.84, 1, 0, 0.18, 0.09, 2.35)
}
part(sleigh, red, 0, 0.49, 0, 1.75, 0.42, 2.2)
part(sleigh, red, 0, 1.2, -0.38, 1.48, 1.58, 1.34, sphere)
part(sleigh, white, 0, 1.98, -0.38, 1.12, 1, 1.08, sphere)
part(sleigh, 0xffba91, 0, 2.1, -0.38, 1, 0.94, 1, sphere)
part(sleigh, red, 0, 2.73, -0.38, 1.13, 1.2, 1.13, cone).rotation.z = -0.22
part(sleigh, white, 0, 2.31, -0.38, 1.19, 0.25, 1.19, sphere)
part(sleigh, white, 0.14, 3.31, -0.38, 0.36, 0.36, 0.36, sphere)
for (let i = -1; i <= 1; i++) {
  const x = i * 0.52,
    y = i ? 0.98 : 1.13
  part(sleigh, [0x09bf93, gold, 0x9742dd][i + 1], x, y, 0.67, 0.5, 2 * y - 1.4, 0.65)
  part(sleigh, white, x, y, 0.67, 0.09, 2 * y - 1.38, 0.68)
  for (const side of [-1, 1]) {
    part(
      sleigh,
      white,
      x + side * 0.098,
      2 * y - 0.62,
      0.67,
      1,
      1,
      1,
      new T.TorusGeometry(0.086, 0.024, 6, 12),
    ).rotation.z = side * 0.38
  }
  part(sleigh, white, x, 2 * y - 0.69, 0.67, 0.52, 0.04, 0.11)
}
drive(0)
const bot = group(0, 0, 3.8)
const brown = 0x8c421d,
  dark = 0x242034
part(bot, brown, 0, 0.42, 0, 1.58, 0.44, 1.55)
for (const s of [-1, 1]) {
  part(bot, 0x542711, s * 0.64, 0.18, 0, 0.15, 0.2, 2)
  part(bot, brown, s * 0.76, 0.69, 0, 0.16, 0.42, 1.65)
  part(bot, gold, s * 0.76, 0.92, 0, 0.17, 0.08, 1.65)
}
part(bot, 0x21b764, 0, 1.3, 0, 1.53, 1.87, 1.25, sphere)
for (const side of [-1, 1]) {
  part(bot, 0x9d40ff, side * 0.54, 2.13, 0, 0.4, 0.92, 0.4, cone).rotation.z = -side * 0.3
  part(bot, 0x4ee464, side * 0.78, 1.15, 0, 0.42, 0.8, 0.42, sphere)
}
for (const a of [-1, 0, 1]) {
  part(bot, white, a * 0.42, 1.76, 0.46, 0.39, 0.45, 0.39, sphere)
  part(bot, dark, a * 0.42, 1.78, 0.64, 0.19, 0.23, 0.13, sphere)
}
part(bot, dark, 0, 1.32, 0.59, 0.78, 0.28, 0.1, sphere)
const bomb = group(0, 0, 0)
part(bomb, dark, 0, 0, 0, 1.13, 1.13, 1.13, sphere)
part(bomb, red, 0, 0, 0, 1.16, 0.26, 1.16, sphere, true)
part(bomb, brown, 0, 0.64, 0, 0.12, 0.32, 0.12)
part(bomb, gold, 0, 0.84, 0, 0.32, 0.32, 0.32, sphere, true)
const monster = group(0, 0, 0),
  feet: T.Mesh[] = []
part(monster, 0x9b21bd, 0, 0.72, 0, 1.18, 0.97, 0.89)
part(monster, 0xf13598, 0, 1.2, 0, 1.29, 0.21, 0.99)
part(monster, gold, 0, 0.83, 0, 0.17, 1.1, 1)
for (const s of [-1, 1]) {
  feet.push(part(monster, dark, s * 0.34, 0.16, 0.1, 0.33, 0.32, 0.52, sphere))
  part(monster, white, s * 0.26, 0.83, 0.47, 0.39, 0.39, 0.14, sphere)
  part(monster, dark, s * 0.26, 0.81, 0.55, 0.18, 0.21, 0.09, sphere)
  part(monster, gold, s * 0.18, 1.44, 0, 0.48, 0.27, 0.25, sphere).rotation.z = s * 0.52
}
export { sleigh, feet, monster, bomb, bot }
