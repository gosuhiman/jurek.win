import { element } from './dom.ts'
import { shortcut } from './levels.ts'
import { enableAudio } from './purple.ts'
import { round } from './round.ts'
import {
  slide,
  transition,
  chooseHero,
  newGame,
  jump,
  treetops,
  startTreetops,
  changeScreen,
  startLevel,
  team,
  enterGame,
  pick,
  basketScreen,
} from './screens.ts'
import { clearing, hazards, keys } from './actors.ts'
import { showPoints } from './treasure.ts'
import { showLives } from './encounters.ts'

window.addEventListener('contextmenu', (e) => e.preventDefault())
window.addEventListener('mousemove', (e) => {
  if (
    e.buttons & 2 &&
    !round.basketMode &&
    !transition.active &&
    !clearing.visible &&
    !round.celebration &&
    !slide.active &&
    !round.won
  )
    round.yaw -= e.movementX * 0.006
})
const localPreview = import.meta.env.DEV && ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)
document
  .querySelectorAll<HTMLButtonElement>('#pick button')
  .forEach((button, index) => (button.onclick = () => chooseHero(index)))
newGame()
element('#skyShortcut').hidden = !localPreview
window.addEventListener('keydown', (e) => {
  if (e.repeat || transition.active || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
  if (round.ready && (e.code === 'KeyL' || round.basketMode)) {
    if (e.code === 'KeyL' || e.code === 'KeyI' || e.code === 'Escape') {
      keys.clear()
      team.suspend()
      transition.start(() => {
        round.basketMode = e.code === 'KeyL' && !round.basketMode
        basketScreen.hidden = !round.basketMode
        element('#loading p').textContent = '★ 0'
      })
    }
    return
  }
  if (e.code === 'KeyB') return changeScreen(newGame)
  if (round.selection) {
    if (
      ![
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'Space',
        'KeyT',
        'KeyR',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
      ].includes(e.code)
    )
      return
    return changeScreen(() => {
      enterGame()
      const id = shortcut(e.code, localPreview)
      if (id) startLevel(id)
    })
  }
  if (!pick.hidden) {
    const index = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code)
    if (index >= 0) chooseHero(index)
    if (e.code === 'KeyJ') chooseHero(1)
    if (e.code === 'KeyT') {
      chooseHero(0)
      changeScreen(() => {
        enterGame()
        startLevel('sea')
      })
    }
    return
  }
  enableAudio()
  if (e.code === 'KeyG') return team.toggle()
  if (e.code === 'KeyH') return team.help()
  if (team.relay(e.code, true)) return
  keys.add(e.code)
  const destination = shortcut(e.code, localPreview)
  if (destination) return changeScreen(() => startLevel(destination))
  if (round.celebration) return
  if (e.code === 'KeyO' && treetops.world.visible) treetops.boat()
  if (localPreview && e.code === 'KeyU') return changeScreen(() => startTreetops(true))
  if (
    e.code === 'KeyI' &&
    round.points >= 5 &&
    !round.boosted &&
    !round.won &&
    !treetops.world.visible &&
    !round.restartDelay &&
    !hazards.caught &&
    !slide.active
  ) {
    round.points -= 5
    round.boosted = true
    round.lives = 10
    showLives()
    showPoints()
  }
  if (e.code === 'Space') jump()
})
window.addEventListener('keyup', (e) => {
  team.relay(e.code, false)
  keys.delete(e.code)
})
window.addEventListener('blur', () => keys.clear())
