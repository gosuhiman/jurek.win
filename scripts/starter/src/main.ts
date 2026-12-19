import * as T from 'three'
import { newRound, catchStar, goal } from './game.ts'
import { createView } from './view.ts'

const page = document.querySelector('main')!
const canvas = document.querySelector('canvas')!
const star = document.querySelector<HTMLButtonElement>('#star')!
const score = document.querySelector('output')!
const header = document.querySelector('header')!
const results = document.querySelector('section')!
const again = document.querySelector<HTMLButtonElement>('#again')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
const view = createView()
let round = newRound()
let switching = false

function resize() {
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight, false)
  const diameter = view.resize(innerWidth, innerHeight)
  star.style.width = star.style.height = diameter + 'px'
}
function show(next: typeof round) {
  round = next
  const won = round.mode === 'won'
  results.hidden = !won
  header.hidden = star.hidden = won
  star.style.left = round.target.x * 100 + '%'
  star.style.top = round.target.y * 100 + '%'
  score.value = '★ ' + round.points + ' / ' + goal
  view.draw(round, 0, reduced.matches)
}

async function changeScreen(next: typeof round, focus: HTMLButtonElement) {
  switching = true
  page.inert = true
  const duration = reduced.matches ? 0 : 180
  const fade = page.animate([{ opacity: 1 }, { opacity: 0 }], { duration, fill: 'forwards' })
  await fade.finished
  show(next)
  fade.cancel()
  await page.animate([{ opacity: 0 }, { opacity: 1 }], { duration }).finished
  page.inert = false
  switching = false
  focus.focus({ preventScroll: true })
}

star.addEventListener('click', () => {
  if (switching || round.mode !== 'playing') return
  view.celebrate()
  const next = catchStar(round, Math.random)
  if (next.mode === 'won') void changeScreen(next, again)
  else show(next)
})
again.addEventListener('click', () => {
  if (!switching) void changeScreen(newRound(), star)
})

window.addEventListener('resize', resize)
resize()
show(round)
const clock = new T.Timer()
clock.connect(document)
renderer.setAnimationLoop(() => {
  clock.update()
  view.draw(round, Math.min(clock.getDelta(), 0.05), reduced.matches)
  renderer.render(view.scene, view.camera)
})
