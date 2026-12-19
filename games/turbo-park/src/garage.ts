import * as T from 'three'
import { $ } from './scene.ts'
import { round } from './round.ts'

const main = $('main'),
  boost = $('#boost')
const cars: [string, number, number, number, number, number][] = [
  ['Bąbel', 25.6, 0x53e6ac, 0.82, 1.19, 0.76],
  ['Lis', 30.4, 0xff7832, 0.9, 1.09, 0.85],
  ['Piorun', 35.2, 0x398fff, 0.97, 1, 0.95],
  ['Rakieta', 40.0, 0xf71f46, 1, 0.92, 1],
  ['Kometa', 44.8, 0xae55ff, 1.06, 0.86, 1.05],
  ['Supersonik', 51.2, 0xffbf00, 1.12, 0.8, 1.12],
]
try {
  round.level = round.unlocked = T.MathUtils.clamp(
    parseInt(localStorage.getItem('turbo-level') ?? '0') || 0,
    0,
    cars.length - 1,
  )
} catch {}
round.parkCar = round.level
const garage = $('dialog')
function toggleGarage() {
  if (garage.open) {
    garage.close()
    return
  }
  $('section').innerHTML = cars
    .map(
      ([name, v], i) =>
        '<div style="opacity:' +
        (i <= round.unlocked ? 1 : 0.6) +
        '"><span>' +
        (i <= round.unlocked ? '★' : '🔒') +
        ' ' +
        (i + 1) +
        '. ' +
        name +
        '</span><strong>' +
        Math.round(v * 3.6) +
        ' km/h</strong></div>',
    )
    .join('')
  garage.showModal()
}
export { toggleGarage, cars, main, garage, boost }
