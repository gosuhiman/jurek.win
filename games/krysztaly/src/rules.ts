import type { Job, Village, Spot } from './game.ts'
import { bestOre } from './minerals.ts'
import { forest } from './map.ts'

export function hitCrystal(v: Village, damage: number) {
  v.crystal = Math.max(0, v.crystal - damage)
  if (!v.crystal && v.backups > 0) {
    v.backups--
    v.destroyed++
    v.crystalMax = v.reserveHp.shift() ?? 100
    v.crystal = v.crystalMax
  }
}
export function crystalCount(v: Village) {
  return Number(v.crystal > 0) + v.backups
}
export function crystalSpot(i: number): Spot {
  if (!i) return { x: 0, z: 0 }
  const angle = i * 2.4
  return { x: -3 + Math.cos(angle) * 2.3, z: 4.7 + Math.sin(angle) * 1.45 + Math.floor((i - 1) / 5) * 3 }
}
export function nearestTree(v: Village, from: Spot) {
  let target = -1,
    distance = Infinity
  forest.forEach((p, i) => {
    if (p.x > 2.4 && !v.bridge && !v.boat) return
    if (v.felled.includes(i) || v.jobs.some((t) => t.job === 'wood' && t.target === i)) return
    const d = Math.hypot(p.x - from.x, p.z - from.z)
    if (d < distance) {
      distance = d
      target = i
    }
  })
  return target
}
export function squadSize(population: number, roll: number) {
  const available = Math.max(0, population - 1)
  if (available <= 3 || roll < 0.6) return available
  return Math.min(available - 1, 3 + Math.floor(((roll - 0.6) / 0.4) * (available - 3)))
}
export function rivalPlan(v: Village): Job {
  const population = v.alive.length
  if (v.hungry || v.apples + v.fish * (v.fire ? 6 : 3) < population * 3) {
    if (!v.bridge) return 'food'
    return v.fire && v.fish === 0 ? 'fish' : 'cross'
  }
  if (v.homes - v.removed.length > population) return 'recycle'
  if (population < 2) return v.wood >= 5 ? 'build' : 'wood'
  if (!v.mine) {
    if (v.stones < 3) return 'stone'
    if (!v.shovels) return v.wood >= 2 ? 'shovel' : 'wood'
    return 'mine'
  }
  if (bestOre(v.ores) > v.pick && v.pick < 0) return 'pick'
  if (v.spears < 1) return v.iron ? 'spear' : 'iron'
  if (!v.bridge) return v.wood >= 3 ? 'bridge' : 'wood'
  if (population < 5) return v.wood >= 5 ? 'build' : 'wood'
  if (!v.boat) return v.wood >= 3 ? 'boat' : 'wood'
  if (!v.fire) {
    if (!v.flint || v.stones < 3) return 'stone'
    return v.wood ? 'fire' : 'wood'
  }
  if (v.spears < population) return v.iron ? 'spear' : 'iron'
  if (crystalCount(v) < 2) {
    if (!v.gems) return 'iron'
    return v.stones >= 6 ? 'crystal' : 'stone'
  }
  if (bestOre(v.ores) > v.pick) return 'pick'
  if (population < 25) return v.wood >= 5 ? 'build' : 'wood'
  return v.fish < population ? 'fish' : 'cross'
}
