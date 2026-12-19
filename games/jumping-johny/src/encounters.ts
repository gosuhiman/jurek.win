import { makeLaser } from './laser.ts'
import { scene, camera } from './render.ts'
import { element } from './dom.ts'
import { courses as courseSpecs } from './levels.ts'
import { spiritMaterial, isArtMesh, prop } from './models.ts'
import { named } from './modelParts.ts'
import { round, shotInterval } from './round.ts'
import { activeCourse, center } from './course.ts'
import { effects } from './actors.ts'

const radius = 0.9
const laser = makeLaser(radius)
const { target } = laser
scene.add(target)

function updateLaser(dt: number) {
  if (round.won) {
    target.visible = false
    return
  }
  const before = round.untilShot
  round.untilShot -= dt
  if (before > 3 && round.untilShot <= 3) {
    target.position.set(round.x, 0.065, -round.s)
    target.visible = true
    round.hit = false
  }
  if (before > 0 && round.untilShot <= 0) {
    round.hit = Math.hypot(round.x - target.position.x, round.s + target.position.z) <= radius
  }
  if (round.untilShot <= -0.65) target.visible = false
  if (target.visible) laser.animate(round.untilShot, camera)
  if (round.untilShot <= -1) round.untilShot += shotInterval
  return before > 0 && round.untilShot <= 0 && round.hit
}
const hearts = element('#hearts')
const warning = element('#warning')
let heartDisplay = ''
function showLives() {
  const total = round.boosted ? 10 : courseSpecs[activeCourse()].lives
  if (heartDisplay === round.lives + '/' + total) return
  heartDisplay = round.lives + '/' + total
  hearts.className = round.boosted ? 'boost' : ''
  hearts.textContent = '♥'.repeat(Math.floor(round.lives))
  if (round.lives % 1) {
    const half = document.createElement('span')
    half.className = 'half'
    half.textContent = '♥'
    hearts.append(half)
  }
  const empty = document.createElement('span')
  empty.style.color = 'black'
  empty.textContent = '♥'.repeat(Math.max(0, total - Math.ceil(round.lives)))
  hearts.append(empty)
}
let ghostTime = 0
const ghostMaterials = [0x91ecff, 0xd3a4ff, 0xff9ecb].map(spiritMaterial)
const ghosts = Array.from(
  { length: Math.max(...Object.values(courseSpecs).map((spec) => spec.ghostHomes.length)) },
  (_, n) => {
    const body = prop(scene, 'Wisp')
    body.traverse((part) => {
      if (!isArtMesh(part) || part.material.name !== 'Spirit') return
      part.material = ghostMaterials[n % ghostMaterials.length]
    })
    return {
      body,
      home: round.course[0],
      near: 0,
      wings: ['WingL', 'WingR'].map((name) => named(body, name)),
    }
  },
)
function resetGhosts() {
  ghostTime = 0
  round.lives = courseSpecs[activeCourse()].lives
  ghosts.forEach((g, n) => {
    const index = courseSpecs[activeCourse()].ghostHomes[n]
    g.body.visible = index !== undefined
    if (!g.body.visible) return
    g.home = round.course[index]
    g.body.position.set(center(g.home), 0.62, -(g.home.a + g.home.b) / 2)
    if (round.level === 'sky' && n === 0) g.body.position.x += 1.5
    g.near = 0
  })
}
function updateGhosts(dt: number, lastY: number) {
  ghostTime += dt
  let longest = 0
  for (const g of ghosts) {
    if (!g.body.visible) continue
    const p = g.body.position
    const phase = ghostTime * 1.6 + g.home.a + (round.level === 'sky' && g === ghosts[0] ? Math.PI : 0)
    const chase = Math.hypot(p.x - round.x, p.z + round.s) < 5 && round.y >= 0 && !round.won
    const tx = chase ? round.x : center(g.home) + Math.sin(phase) * 0.85
    const tz = chase ? -round.s - 0.58 : -(g.home.a + g.home.b) / 2 + Math.cos(phase) * 1.8
    const step = Math.min(1, (dt * (chase ? 3 : 1.65)) / Math.max(0.001, Math.hypot(tx - p.x, tz - p.z)))
    p.x += (tx - p.x) * step
    p.z += (tz - p.z) * step
    p.y = 0.62 + 0.07 * Math.sin(phase * 2)
    g.wings[0].rotation.z = 0.35 * Math.sin(phase * 5)
    g.wings[1].rotation.z = -g.wings[0].rotation.z
    const distance = Math.hypot(p.x - round.x, p.z + round.s)
    if (distance < 0.88 && lastY > 1 && round.y <= 1 && round.speed < 0) {
      effects.pop(g.body, 0x68faff)
      round.speed = 5
      round.y = 1
      round.grounded = false
      continue
    }
    g.near = chase && distance < 1.35 ? g.near + dt : 0
    longest = Math.max(longest, g.near)
  }
  if (longest >= 3 - 1e-8) {
    round.lives = Math.max(0, round.lives - 1)
    for (const g of ghosts) g.near = 0
    longest = 0
  }
  showLives()
  warning.textContent = longest ? 'Wskocz na duszka! ' + Math.ceil(3 - longest) + ' s' : ''
  return round.lives === 0
}
export { ghosts, warning, hearts, target, resetGhosts, showLives, updateGhosts, updateLaser }
