export function raceLength(level: number) {
  return 500 + 200 * level
}
export function turboSpeed(speed: number, age: number) {
  return age < 10 ? speed * 1.6 : speed
}
