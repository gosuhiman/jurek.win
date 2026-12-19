import { nextPosition } from './game.ts'
const star = document.querySelector<HTMLButtonElement>('#star')!
const score = document.querySelector('output')!
let points = 0

star.addEventListener('click', () => {
  score.value = String(++points)
  const { left, top } = nextPosition(Math.random)
  star.style.left = left + '%'
  star.style.top = top + '%'
})
