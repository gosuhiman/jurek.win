export function nextPosition(random: () => number) {
  return { left: 15 + random() * 70, top: 30 + random() * 50 }
}
