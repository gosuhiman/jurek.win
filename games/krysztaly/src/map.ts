export const forest = Array.from({ length: 10 }, (_, i) => ({
  x: 1.45 - (i % 5) * 1.46,
  z: -3.6 - Math.floor(i / 5) * 1.4,
}))
for (let i = 0; i < 38; i++) {
  const x = 12 * Math.sin(i * 5)
  if (x < 2 || x > 5.5) forest.push({ x, z: -5.5 - (i % 4) * 1.12 })
}
for (let i = 0; i < 12; i++) forest.push({ x: -7 - (i % 3), z: i - 6 })
forest.push({ x: -5, z: 1.6 }, { x: 6, z: 0 }, { x: 6.6, z: -2 })
export const originalForestSize = forest.length
for (let row = 0; row < 17; row++) {
  for (let col = 0; col < 20; col++) {
    const x = -15 + col * 1.6 + 0.23 * Math.sin(row * 13 + col)
    const z = -15 + row * 1.68 + 0.21 * Math.cos(col * 9 + row)
    if (x > 1.75 && x < 5.4) continue
    if (x > -10 && x < 2 && z < -9) continue
    if (x > -6.7 && x < 2 && z > -3 && z < 5.5) continue
    if (x > 4 && x < 7 && Math.abs(z) < 2) continue
    if (forest.every((p) => Math.hypot(p.x - x, p.z - z) > 1.24)) forest.push({ x, z })
  }
}
export const enemy = { x: -1, z: -11 }
export const boatCost = 3
