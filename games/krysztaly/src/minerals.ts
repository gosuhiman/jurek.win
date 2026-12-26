export const ores = [
  { name: 'Kwarc', speed: 1.5, hp: 150, color: 0xbb84ff },
  { name: 'Rubin', speed: 2, hp: 220, color: 0xff3469 },
  { name: 'Diament', speed: 3, hp: 350, color: 0x73faff },
]
export function rollOre(n: number) {
  return n < 0.65 ? 0 : n < 0.9 ? 1 : 2
}
export function equipment() {
  return { ores: [0, 0, 0], pick: -1, crystalMax: 100, reserveHp: [] as number[] }
}
export function bestOre(stock: number[]) {
  for (let i = stock.length - 1; i >= 0; i--) if (stock[i] > 0) return i
  return -1
}
export function speed(pick: number) {
  return ores[pick]?.speed ?? 1
}
