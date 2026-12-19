import { raceLength } from './rules.ts'
export const routeEnd = raceLength(5) + 155
// All track meshes, hazards and the chase camera share this world-space spine.
export function center(s: number) {
  return 10 * Math.sin(s / 45) + 6 * Math.cos(s / 30)
}
export function heading(s: number) {
  return -Math.atan((10 / 45) * Math.cos(s / 45) - 0.2 * Math.sin(s / 30))
}
