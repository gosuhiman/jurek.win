import { wrap, rewardFor } from './rules.ts'
import * as T from 'three'
import { renderer, camera, $, scene } from './scene.ts'
import { round } from './round.ts'
import { names, random, tau, models, rocks, smallShips, markers, player, halo, stars } from './models.ts'
import { release, direction } from './input.ts'

type SpaceObject = {
  body: T.Group
  marker: T.Mesh
  type: number
  r: number
  velocity: T.Vector2
  danger: boolean
}
const objects: SpaceObject[] = []
function resize() {
  const scale = Math.min(innerWidth / 21, innerHeight / 25)
  round.width = innerWidth / scale
  round.height = innerHeight / scale
  Object.assign(camera, {
    left: -round.width / 2,
    right: round.width / 2,
    top: round.height / 2,
    bottom: -round.height / 2,
  })
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(innerWidth, innerHeight)
}
window.onresize = resize
resize()
const points = (value: number) => value.toLocaleString('pl-PL', { maximumFractionDigits: 10 })
function hud() {
  $('#stage').textContent = names[round.level]
  $('#score').textContent = points(round.score) + ' pkt'
  $('progress').value = round.level === 11 ? 10 : round.score % 10
  $('#goal').textContent =
    round.level === 11
      ? 'Wszystkie przemiany zdobyte!'
      : points(round.score % 10) + ' / 10  →  ' + names[round.level + 1]
}
function flash(text: string) {
  $('#flash').textContent = text
  round.flashTime = 1.55
}
// Strength changes with level, but every encounter uses the same visible radius.
const bodyRadius = 0.9
const worldWidth = Math.max(68, round.width + 10)
const worldHeight = Math.max(50, round.height + 10)
function place(o: SpaceObject, initial = false) {
  const { body, r, type } = o
  let x = 0,
    y = 0
  for (let attempt = 0; attempt < 50; attempt++) {
    x = random(-0.5, 0.5) * worldWidth
    y = random(-0.5, 0.5) * worldHeight
    if (!initial && Math.abs(x) < round.width / 2 + r && Math.abs(y) < round.height / 2 + r) continue
    if (
      Math.hypot(x, y) > round.radius + r + 2 &&
      objects.every(
        (b) => b === o || Math.hypot(x - b.body.position.x, y - b.body.position.y) > r + b.r + 0.38,
      )
    )
      break
  }
  body.position.set(x, y, 0)
  const angle = random(0, tau)
  o.velocity.set(Math.cos(angle), Math.sin(angle)).multiplyScalar(type > 0 ? 1.1 : random(2, 4.8))
  if (type <= 0) body.rotation.z = angle - Math.PI / 2
}
function populate() {
  for (let type = -1; type <= 10; type++) {
    const count = type === -1 ? 60 : type === 0 ? 10 : 3
    for (let i = 0; i < count; i++) {
      const body = new T.Group()
      const marker = markers[0].clone()
      const model = type === -1 ? smallShips[i % 3] : type === 0 ? rocks[i % 2] : models[type]
      body.add(model.clone(), marker)
      const o = { body, marker, type, r: bodyRadius, velocity: new T.Vector2(), danger: false }
      body.scale.setScalar(o.r)
      place(o, true)
      scene.add(body)
      objects.push(o)
    }
  }
}
function stage(next: number) {
  round.level = next
  round.radius = round.level === 11 ? 5 : bodyRadius
  player.clear()
  player.add(models[round.level].clone())
  if (round.level !== 11) player.add(halo)
  player.scale.setScalar(round.radius)
  $('#win').hidden = round.level !== 11
  $('#you').hidden = round.level === 11
  $('footer').hidden = round.level === 11
  round.grace = 1.35
  if (!objects.length) populate()
  for (const o of objects) {
    o.body.visible = round.level !== 11
    o.danger = o.type > round.level
    o.marker.visible = o.type !== round.level
    o.marker.material = markers[Number(o.danger)].material
  }
  hud()
}
function reset() {
  release()
  round.score = 0
  round.active = false
  flash('')
  stage(0)
  for (const o of objects) if (o.body.position.length() < round.radius + o.r + 2) place(o, true)
}
$('button').onclick = reset
function step(dt: number) {
  const model = player.children[0]
  if (round.level === 11) {
    model.rotation.z += dt * 0.32
    return
  }
  if (round.level === 0) model.rotation.y += dt * 0.65
  else model.children[0].rotation.y += dt * 0.48
  const movement = direction().multiplyScalar(9 + round.level * 0.25)
  if (movement.length()) round.active = true
  if (!round.active) return
  round.grace -= dt
  halo.material.opacity = round.grace > 0 ? 0.6 + 0.4 * Math.sin(round.grace * 18) : 0.95
  stars.position.x -= movement.x * dt * 0.3
  stars.position.y -= movement.y * dt * 0.3
  if (Math.abs(stars.position.x) > 22) stars.position.x = 0
  if (Math.abs(stars.position.y) > 22) stars.position.y = 0
  moveObjects(dt, movement)
}
function moveObjects(dt: number, movement: T.Vector2) {
  for (let i = objects.length - 1; i >= 0; i--) {
    const o = objects[i]
    const p = o.body.position
    p.x = wrap(p.x + (o.velocity.x - movement.x) * dt, worldWidth)
    p.y = wrap(p.y + (o.velocity.y - movement.y) * dt, worldHeight)
    if (o.type === round.level) continue
    const contact = Math.hypot(p.x, p.y) < round.radius + o.r
    if (contact && o.danger) {
      if (round.grace > 0) continue
      reset()
      flash(names[o.type] + ' cię połyka! Od nowa!')
      return
    }
    if (contact) {
      place(o)
      const reward = rewardFor(o.type, round.level)
      round.score += reward
      if (round.score >= (round.level + 1) * 10) {
        stage(round.level + 1)
        flash(round.level === 11 ? '' : names[round.level] + '!')
        return
      }
      hud()
      flash('+' + points(reward))
      round.flashTime = 0.42
    }
  }
}
export { reset, step }
