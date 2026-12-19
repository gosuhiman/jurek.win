import { expansionStart } from './levels.ts'
export function approachTime(level: number) {
  return level <= 3
    ? 16 - 2 * level
    : level < expansionStart
      ? 10 - (level - 3) * 0.25
      : 4 + 2 * Math.exp(-(level - 19) / 80)
}
