import * as T from 'three'
import { toggleGarage, main, cars, garage, boost } from './garage.ts'
import { switchMode, openPicker, picker, choose, enterPark } from './modes.ts'
import { round } from './round.ts'
import { $, renderer } from './scene.ts'
import { prepare } from './race.ts'
import { hop, rebuild } from './driving.ts'
import { repair } from './damage.ts'
import { held } from './controls.ts'

$('#garage').onclick = () => (round.free ? switchMode() : toggleGarage())
$('dialog button').onclick = toggleGarage
function input(action: number) {
  if (garage.open) return
  if (round.free) {
    if (action === 0) hop()
    return
  }
  if (round.mode === 'end') {
    if (action !== 0) return
    if (round.hp) round.level = (round.level + 1) % cars.length
    prepare()
    round.mode = 'race'
    main.textContent = ''
    return
  }

  round.mode = 'race'
  main.textContent = ''
  if (action === 0) {
    if (round.now - round.boostAt >= 20) round.boostAt = round.now
  } else round.lane = T.MathUtils.clamp(round.lane + action, -1, 1)
}
window.onkeydown = (e) => {
  const code = e.code || 'Key' + e.key?.toUpperCase()
  if (
    round.free &&
    ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)
  ) {
    if (picker.open) picker.close()
    if (garage.open) garage.close()
    held.add(code)
    e.preventDefault?.()
    return
  }
  if (e.repeat) return
  if (code === 'KeyE') {
    if (!round.free) enterPark()
    if (picker.open) picker.close()
    else openPicker()
    return
  }
  if (e.code === 'KeyM' || e.key?.toLowerCase() === 'm') {
    enterPark()
    return
  }
  if (round.free && !garage.open && /^[1-6]$/.test(e.key || e.code?.replace(/^(Digit|Numpad)/, ''))) {
    choose(Number(e.key || e.code.slice(-1)) - 1)
    return
  }
  if (picker.open) {
    if (e.code === 'KeyG') picker.close()
    return
  }
  if (e.code === 'KeyG') {
    if (round.free) openPicker()
    else toggleGarage()
    return
  }
  if (e.code === 'KeyT') {
    switchMode()
    return
  }
  if (round.free && !garage.open) {
    held.add(e.code)
    if (code === 'KeyJ') hop()
    if (e.code === 'KeyR') repair()
    if (e.code === 'KeyB') rebuild()
    if (e.code !== 'Space') return
  }
  if (garage.open) return
  if (['KeyA', 'ArrowLeft'].includes(e.code)) input(-1)
  if (['KeyD', 'ArrowRight'].includes(e.code)) input(1)
  if (e.code === 'Space') {
    e.preventDefault()
    input(0)
  }
}
$('#left').onpointerdown = () => input(-1)
$('#right').onpointerdown = () => input(1)
boost.onpointerdown = () => input(0)
let dragX: number | null = null
const surface = renderer.domElement
surface.onpointerdown = (e) => {
  if (!round.free) return
  surface.setPointerCapture(e.pointerId)
  dragX = e.clientX
}
surface.onpointermove = (e) => {
  if (dragX === null || !round.free) return
  round.angle += (e.clientX - dragX) * 0.009
  dragX = e.clientX
}
surface.onlostpointercapture = () => (dragX = null)
cars.forEach(([name, speed, color], i) => {
  const btn = document.createElement('button')
  btn.style.color = '#' + color.toString(16).padStart(6, '0')
  btn.innerHTML = i + 1 + '. ' + name + '<small>' + Math.round(speed * 3.6) + ' km/h</small>'
  btn.onclick = () => choose(i)
  $('#choices').appendChild(btn)
})
$('#cancel').onclick = () => picker.close()
$('#play').onclick = enterPark
$('#change').onclick = openPicker
for (const [id, key] of [
  ['left', 'KeyA'],
  ['right', 'KeyD'],
  ['gas', 'KeyW'],
  ['reverse', 'KeyS'],
]) {
  const button = $('#' + id)
  button.addEventListener('pointerdown', (e) => {
    if (!round.free) return
    button.setPointerCapture(e.pointerId)
    held.add(key)
  })
  button.onlostpointercapture = () => held.delete(key)
}
$('#repair').onclick = repair
window.onkeyup = (e) => held.delete(e.code || 'Key' + e.key?.toUpperCase())
window.onblur = () => held.clear()
