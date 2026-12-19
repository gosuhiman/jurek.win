import { round } from './round.ts'
import { $ } from './scene.ts'
import { houses, town } from './town.ts'

const map = document.createElement('canvas')
map.width = map.height = 168
map.style.cssText =
  'position:fixed;top:10px;right:10px;width:min(22vw,168px);border:3px solid white;border-radius:16px;pointer-events:none'
document.body.appendChild(map)
const pen = map.getContext('2d')!
let px = 0,
  pz = 0,
  direction = 0,
  heading = 0,
  pending = 0,
  turnLock = 0
function steer(side: number) {
  if (round.state === 'end') return
  pending = side
  $('#left').style.background = side < 0 ? '#00865c' : ''
  $('#right').style.background = side > 0 ? '#00865c' : ''
  $('output').textContent = round.dodges + ' / 10 ' + (side < 0 ? '←' : '→')
}
function drive(dt: number) {
  const step = 12 * dt
  const dx = Math.round(Math.sin((direction * Math.PI) / 2))
  const dz = -Math.round(Math.cos((direction * Math.PI) / 2))
  const along = px * dx + pz * dz
  turnLock = Math.max(0, turnLock - step)
  const center = Math.round(along / 20) * 20
  if (pending && !turnLock && Math.abs(center - along) <= 4) {
    direction += pending
    round.lead = Math.min(12, round.lead + 5)
    pending = 0
    turnLock = 5
    $('#left').style.background = ''
    $('#right').style.background = ''
    $('output').textContent = round.dodges + ' / 10'
    px += Math.round(Math.sin((direction * Math.PI) / 2)) * step
    pz -= Math.round(Math.cos((direction * Math.PI) / 2)) * step
  } else {
    px += dx * step
    pz += dz * step
  }
  // Ease back to the middle of the new street after an early or late turn.
  const align = 1 - Math.exp(-9 * dt)
  if (direction % 2 === 0) px += (Math.round(px / 20) * 20 - px) * align
  else pz += (Math.round(pz / 20) * 20 - pz) * align
  if (Math.abs(px) > 104) px -= Math.sign(px) * 208
  if (Math.abs(pz) > 104) pz -= Math.sign(pz) * 208
  heading += ((direction * Math.PI) / 2 - heading) * (1 - Math.exp(-10 * dt))
  const c = Math.cos(heading),
    s = Math.sin(heading)
  town.rotation.y = heading
  town.position.set(-px * c - pz * s, 0, px * s - pz * c)

  pen.fillStyle = '#182449'
  pen.fillRect(0, 0, 168, 168)
  pen.fillStyle = '#6489bf'
  for (let i = 4; i <= 164; i += 16) {
    pen.fillRect(i - 3, 0, 6, 168)
    pen.fillRect(0, i - 3, 168, 6)
  }
  pen.fillStyle = '#ff5858'
  for (const h of houses)
    if (!h.userData.sent) pen.fillRect(82 + h.position.x * 0.8, 82 + h.position.z * 0.8, 4, 4)
  pen.save()
  pen.translate(84 + px * 0.8, 84 + pz * 0.8)
  pen.rotate(heading)
  pen.fillStyle = '#ffea47'
  pen.beginPath()
  pen.moveTo(0, -8)
  pen.lineTo(-5, 5)
  pen.lineTo(5, 5)
  pen.fill()
  pen.restore()
}
export { drive, steer }
