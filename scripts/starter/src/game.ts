export const goal = 5
type Spot = { x: number; y: number }
export type Round = { points: number; target: Spot; mode: 'playing' | 'won' }

export function newRound(): Round {
  return { points: 0, target: { x: 0.5, y: 0.36 }, mode: 'playing' }
}

// Screen fractions keep the target clear of the HUD, scenery and return link.
export function catchStar(round: Round, random: () => number): Round {
  if (round.mode !== 'playing') return round
  const points = round.points + 1
  if (points === goal) return { ...round, points, mode: 'won' }
  const left = round.target.x >= 0.5
  const target = { x: (left ? 0.2 : 0.61) + random() * 0.19, y: 0.27 + random() * 0.22 }
  return { points, target, mode: 'playing' }
}
