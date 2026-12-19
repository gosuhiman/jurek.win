import { leap } from './chase.ts'
import { steer } from './navigation.ts'
import { round } from './round.ts'
import { $ } from './scene.ts'

window.onkeydown = (e) => {
  if (!e.repeat && round.state !== 'end') {
    if (['KeyA', 'ArrowLeft'].includes(e.code) || e.key?.toLowerCase() === 'a') steer(-1)
    if (['KeyD', 'ArrowRight'].includes(e.code) || e.key?.toLowerCase() === 'd') steer(1)
  }
  if (e.code === 'Space') {
    e.preventDefault()
    if (!e.repeat) leap()
  }
}
$('#jump').onpointerdown = leap
$('#left').onpointerdown = () => steer(-1)
$('#right').onpointerdown = () => steer(1)
