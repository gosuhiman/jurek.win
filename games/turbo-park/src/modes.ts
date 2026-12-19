import { round } from './round.ts'
import { $, scene } from './scene.ts'
import { update } from './race.ts'
import { car, styleCar } from './car.ts'
import { dent, repair } from './damage.ts'
import { shadow } from './track.ts'
import { park } from './park.ts'
import { resetChassis, driveFree, rebuild } from './driving.ts'
import { held } from './controls.ts'
import { garage } from './garage.ts'

let saved: string[]
function switchMode() {
  if (garage.open) return
  round.free = !round.free
  held.clear()
  const labels = ['b', 'output', 'strong', 'main', '#left', '#right', '#garage']
  if (round.free) {
    resetChassis()
    saved = labels.map((id) => $(id).innerHTML)
    styleCar(round.parkCar)
    park.add(car, shadow)
    car.visible = true
    car.rotation.set(0, 0, 0)
    dent(round.damage)
    round.v = 0
    $('#garage').textContent = 'T • Wróć na tor'
    $('#left').textContent = '◀ A'
    $('#right').textContent = 'D ▶'
  } else {
    styleCar(round.level)
    scene.add(car, shadow)
    dent(0)
    car.rotation.set(0, 0, 0)
    labels.forEach((id, i) => ($(id).innerHTML = saved[i]))
    $('progress').value = round.distance
    update(0)
  }
  $('#pedals').hidden = !round.free
  $('#change').hidden = !round.free
  $('#play').textContent = round.free ? 'M • Na start placu' : 'M • Jedź na plac'
}
const picker = document.querySelector<HTMLDialogElement>('#picker')!
function enterPark() {
  if (garage.open) garage.close()
  if (picker.open) picker.close()
  held.clear()
  if (!round.free) switchMode()
  round.px = round.angle = round.v = round.height = round.vy = 0
  round.pz = 34
  resetChassis()
  rebuild()
  repair()
  driveFree(0)
}
function openPicker() {
  if (garage.open) garage.close()
  held.clear()
  picker.showModal()
}
function choose(index: number) {
  if (picker.open) picker.close()
  round.parkCar = index
  repair()
  styleCar(round.parkCar)
}
export { switchMode, openPicker, picker, choose, enterPark }
