export function remainingHearts(hearts: number, kind: string) {
  return Math.max(0, hearts - (kind === 'monster' ? 2 : 1))
}
export function chaseOver(hearts: number, dodges: number) {
  return !hearts || dodges >= 10
}
