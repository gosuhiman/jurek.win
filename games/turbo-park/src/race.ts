import { raceLength, turboSpeed } from './rules.ts'
import * as T from 'three'
import { round } from './round.ts'
import { obstacles, shadow, rows, road, finish } from './track.ts'
import { $, camera } from './scene.ts'
import { cars, main, boost } from './garage.ts'
import { styleCar, jets, car } from './car.ts'
import { driveFree } from './driving.ts'

function prepare() {
  styleCar(round.level)
  const name = cars[round.level][0]
  round.goal = raceLength(round.level)
  round.distance = round.x = round.lane = round.hit = round.jump = 0
  round.hp = 3
  $('b').textContent = '♥ ♥ ♥'
  $('progress').max = round.goal
  $('progress').value = 0
  $('output').textContent = '0 / ' + round.goal + ' m'
  $('#garage').textContent = round.level + 1 + '/6 • ' + name + ' • G – garaż'
  for (const o of obstacles) {
    o.passed = false
    const side = [0, -5, 5, 0, 5, -5, 0, 5, -5][(o.at / 50 + round.level * 2) % 9]
    if (o.ramp) for (const m of o.group.children) if (m.position.z <= 0) m.position.x += o.lane - side
    o.lane = side
  }
}
prepare()
function bend(ahead: number) {
  const f = (t: number) => 10 * Math.sin(t / 45) + 6 * Math.cos(t / 30)
  return (f(round.distance + ahead) - f(round.distance)) * T.MathUtils.clamp((ahead - 14) / 28, 0, 1)
}
function update(dt: number) {
  const age = round.now - round.boostAt
  const turbo = age < 10
  const speed = turboSpeed(cars[round.level][1], age)
  finish.position.set(bend(round.goal - round.distance), 0, round.distance - round.goal)
  finish.visible = round.goal - round.distance < 135
  boost.textContent = turbo
    ? '🔥 Turbo ' + Math.ceil(10 - age) + ' s'
    : age < 20
      ? 'Ładowanie ' + Math.ceil(20 - age) + ' s'
      : 'Spacja • Turbo gotowe'
  boost.style.color = turbo ? '#ffe75b' : age < 20 ? '#dfc5ff' : '#7dfafa'
  if (round.free) {
    boost.textContent = '∞ Turbo • Spacja skok'
    boost.style.color = '#7dfafa'
    driveFree(dt)
    return
  }
  if (round.mode === 'race') {
    round.distance = Math.min(round.goal, round.distance + speed * dt)
    round.x += (round.lane * 5 - round.x) * (1 - Math.exp(-11 * dt))
    $('output').textContent = Math.floor(round.distance) + ' / ' + round.goal + ' m'
    $('progress').value = round.distance
    $('strong').textContent = Math.round(speed * 3.6) + ' km/h'
  }
  moveRoad()
  const { climb, message } = checkObstacles(speed)
  updateFinish(message)
  animateCar(dt, speed, turbo, climb)
}
function moveRoad() {
  const pos = road.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const z = (i >> 1) - 145
    pos.setXYZ(i, bend(-z) + (i % 2 ? 7.5 : -7.5), 0, z)
  }
  pos.needsUpdate = true
  rows.forEach((row, i) => {
    const z = ((round.distance + 4 * i) % 152) - 140
    row.position.set(bend(-z), 0, z)
  })
}
function checkObstacles(speed: number) {
  let climb = 0
  let message = ''
  for (const o of obstacles) {
    const gap = o.at - round.distance
    o.group.visible = o.at < round.goal && gap < 135 && gap > -28
    if (!o.group.visible) continue
    o.group.position.set(o.lane + bend(gap), 0, -gap)
    if (o.passed || round.mode !== 'race') continue
    const aligned = Math.abs(round.x - o.lane) < 2.5
    if (o.ramp && gap < Math.max(44, speed * 1.15)) {
      message = 'Rampa ' + (o.lane < 0 ? '◀ po lewej' : o.lane > 0 ? 'po prawej ▶' : 'na środku') + '!'
      if (aligned) climb = Math.max(0, 2 - gap / 4)
    }
    if (gap <= 0) {
      o.passed = true
      if (o.ramp && aligned) round.jump = 1.12
      else if (o.ramp || Math.abs(round.x - o.lane) < 3.15) {
        round.hp--
        round.hit = 0.7
        $('b').textContent = '♥ '.repeat(round.hp) + '♡ '.repeat(3 - round.hp)
      }
    }
  }
  return { climb, message }
}
function updateFinish(message: string) {
  if (round.mode === 'race') {
    main.textContent = round.hit > 0 ? '−1 ♥' : message
    if (!round.hp || round.distance >= round.goal) {
      round.mode = 'end'
      if (round.hp && round.level < cars.length - 1) {
        round.unlocked = Math.max(round.unlocked, round.level + 1)
        try {
          localStorage.setItem('turbo-level', String(round.unlocked))
        } catch {}
        main.innerHTML =
          '<h1>META!</h1>Nowe auto • ' + cars[round.level + 1][0] + '<br>Spacja • Następny poziom'
      } else {
        main.innerHTML = round.hp
          ? '<h1>BRAWO!</h1>Wszystkie auta zdobyte!<br>Spacja • Od początku'
          : '<h1>BUM!</h1>Spacja • Powtórz poziom'
      }
      $('strong').textContent = '0 km/h'
    }
  }
}
function animateCar(dt: number, speed: number, turbo: boolean, climb: number) {
  round.hit = Math.max(0, round.hit - dt)
  round.jump = Math.max(0, round.jump - dt * Math.max(1, speed / 36))
  const t = 1 - round.jump / 1.12
  car.position.set(round.x, round.jump ? 2 * (1 - t) + 14 * t * (1 - t) : climb, 0)
  car.rotation.x = round.jump ? 0.35 - 0.64 * t : climb > 0 ? 0.23 : 0
  car.rotation.y = (round.x - round.lane * 5) * 0.064
  car.rotation.z = (round.x - round.lane * 5) * 0.027
  car.visible = round.hit <= 0 || Math.floor(round.hit * 12) % 2 === 0
  shadow.position.x = round.x
  for (const jet of jets) {
    jet.visible = turbo && round.mode === 'race'
    jet.scale.z = 1.8 + 0.6 * Math.sin(round.now * 48)
    jet.position.z = 2.2 + jet.scale.z / 2
  }
  camera.position.set(round.x * 0.42, 6.6, 10.5)
  camera.lookAt(round.x * 0.38, 1, -9)
}
export { prepare, update }
