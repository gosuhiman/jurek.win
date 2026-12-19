export const wrap = (value: number, span: number) => value - span * Math.round(value / span)
export function rewardFor(type: number, level: number) {
  return 2 ** (type + 1 - level)
}
