import * as THREE from 'three'
import { round } from './round.ts'
import { scene } from './scene.ts'
import { makeGhost, burnMaterial, ROCKET_COST } from './materials.ts'
import { removeHelpers } from './helpers.ts'
import { ball, showMessage, prompt, velocity } from './player.ts'
import { endHunt } from './hunt.ts'

// ---------- BOSS 👑 ----------
// Duży fioletowy duszek w koronie. Leci za tobą i:
//  - PALI drogę za tobą (trzeba cały czas jechać do przodu!)
//  - strzela pomarańczowym pociskiem, który ZAWALA ziemię dookoła ciebie
// Zniszczona ziemia po chwili wraca na swoje miejsce.
// Zbierz 5 duszków i naciśnij B — z kulki wylatuje RAKIETA prosto w bossa!
const BOSS_HP = 40 // tyle życia ma boss
const ROCKET_DAMAGE = 5 // tyle duszków kosztuje rakieta
const RUBBLE_BACK_TIME = 15 // po tylu sekundach zniszczona ziemia wraca
const CRASH_RADIUS = 5 // tak szeroko zawala się ziemia od pocisku bossa
const BURN_RADIUS = 2 // tak szeroko boss pali drogę za tobą

const bossMaterial = new THREE.MeshStandardMaterial({
  color: 0x7a22cc,
  transparent: true,
  opacity: 0.9,
  emissive: 0x9933ff,
  emissiveIntensity: 0.5,
})
const goldMaterial = new THREE.MeshStandardMaterial({ color: 0xffcc00, emissive: 0xaa7700, metalness: 0.6 })
const holeMaterial = new THREE.MeshBasicMaterial({ color: 0x1d152b })
const warnMaterial = new THREE.MeshBasicMaterial({ color: 0xff8800, transparent: true, opacity: 0.6 })
const effects: { mesh: THREE.Mesh; timer: number; grow: boolean }[] = []

function startBoss() {
  const mesh = makeGhost(bossMaterial, 7)
  // Złota korona
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 8), goldMaterial)
    spike.position.set(Math.cos(a) * 0.2, 0.9, Math.sin(a) * 0.2)
    mesh.add(spike)
  }
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.08, 16), goldMaterial)
  band.position.y = 0.8
  mesh.add(band)
  mesh.position.set(round.level.startPos.x, 15, round.level.startPos.z + 25)
  scene.add(mesh)
  round.boss = {
    mesh,
    hp: BOSS_HP,
    flash: 0,
    holes: [],
    trail: [],
    shots: [],
    rockets: [],
    nextShot: 4,
    nextBurn: 3,
  }
}

function endBoss() {
  ball.material.color.set(0x2277ff) // kulka znowu niebieska
  removeHelpers()
  if (!round.boss) return
  scene.remove(round.boss.mesh)
  for (const h of round.boss.holes) scene.remove(h.mesh)
  for (const s of round.boss.shots) scene.remove(s.ring)
  for (const r of round.boss.rockets) scene.remove(r.mesh)
  round.boss = null
  document.getElementById('boss')!.textContent = ''
}

// Robi dziurę w ziemi (czarne koło). burned = spalona droga (pomarańczowy brzeg)
function makeHole(x: number, z: number, radius: number, burned: boolean) {
  if (!round.boss) return
  const g = new THREE.Group()
  const edge = new THREE.Mesh(
    new THREE.CircleGeometry(radius + 0.25, 32),
    burned ? burnMaterial : warnMaterial,
  )
  const hole = new THREE.Mesh(new THREE.CircleGeometry(radius, 32), holeMaterial)
  edge.rotation.x = hole.rotation.x = -Math.PI / 2
  edge.position.y = 0.03
  hole.position.y = 0.04
  g.add(edge, hole)
  g.position.set(x, round.level.groundAt(x, z), z)
  scene.add(g)
  round.boss.holes.push({ x, z, radius, timer: RUBBLE_BACK_TIME, mesh: g })
}

// Kulka wraca na start — wtedy dziury dookoła startu znikają (żeby nie wpaść od razu)
function clearHolesNearStart() {
  if (!round.boss) return
  for (const h of round.boss.holes.slice()) {
    if (Math.hypot(h.x - round.level.startPos.x, h.z - round.level.startPos.z) < h.radius + 6) {
      scene.remove(h.mesh)
      round.boss.holes.splice(round.boss.holes.indexOf(h), 1)
    }
  }
  round.boss.trail = []
}

function updateBoss(time: number, dt: number) {
  if (!round.boss) return
  const b = round.boss.mesh

  // Boss leci za tobą, a co jakiś czas przylatuje NAD ciebie i wtedy strzela
  round.boss.phaseTimer = (round.boss.phaseTimer ?? 5) - dt
  if (round.boss.phaseTimer <= 0) {
    round.boss.over = !round.boss.over
    round.boss.phaseTimer = round.boss.over ? 3.5 : 5 // 3,5 s nad tobą, 5 s za tobą
    round.boss.shotDone = false
  }
  const offset = round.boss.over
    ? new THREE.Vector3(0, 8, 0)
    : new THREE.Vector3(Math.sin(time * 0.7) * 5, 8, 14)
  b.position.lerp(ball.position.clone().add(offset), round.boss.over ? 0.06 : 0.02)

  // Boss jest nad tobą? Kulka robi się CZERWONA! 🔴
  const bossAbove = Math.hypot(b.position.x - ball.position.x, b.position.z - ball.position.z) < 4
  ball.material.color.set(bossAbove ? 0xff2222 : 0x2277ff)
  b.lookAt(ball.position.x, b.position.y, ball.position.z) // patrzy na ciebie!
  round.boss.flash -= dt
  bossMaterial.emissive.set(round.boss.flash > 0 && Math.sin(time * 40) > 0 ? 0xffffff : 0x9933ff)

  // PALI drogę za tobą: zapamiętuje, gdzie byłeś, i 2 sekundy później tam pali
  round.boss.trail.push({ x: ball.position.x, z: ball.position.z, t: time })
  round.boss.nextBurn -= dt
  if (round.boss.nextBurn <= 0 && round.boss.trail.length && time - round.boss.trail[0].t > 2) {
    round.boss.nextBurn = 0.6
    while (round.boss.trail.length > 1 && time - round.boss.trail[1].t > 2) round.boss.trail.shift()
    const p = round.boss.trail[0]
    makeHole(p.x, p.z, BURN_RADIUS, true)
  }

  // Pocisk, który ZAWALA ziemię: najpierw pomarańczowe koło (ostrzeżenie), potem dziura!
  // (strzela tylko raz za każdym razem, gdy jest nad tobą)
  if (bossAbove && !round.boss.shotDone) {
    round.boss.shotDone = true
    const ring = new THREE.Mesh(new THREE.RingGeometry(CRASH_RADIUS - 0.4, CRASH_RADIUS, 40), warnMaterial)
    ring.rotation.x = -Math.PI / 2
    ring.position.set(ball.position.x, 0.06, ball.position.z)
    scene.add(ring)
    round.boss.shots.push({ ring, timer: 1.5 })
  }
  for (const s of round.boss.shots.slice()) {
    s.timer -= dt
    s.ring.scale.setScalar(1 + Math.sin(time * 20) * 0.03) // koło drży
    if (s.timer <= 0) {
      scene.remove(s.ring)
      s.ring.geometry.dispose()
      round.boss.shots.splice(round.boss.shots.indexOf(s), 1)
      makeHole(s.ring.position.x, s.ring.position.z, CRASH_RADIUS, false)
      showMessage('💥 Ziemia się zawala!', 1)
    }
  }

  // Zniszczona ziemia wraca na swoje miejsce
  for (const h of round.boss.holes.slice()) {
    h.timer -= dt
    if (h.timer <= 0) {
      scene.remove(h.mesh)
      round.boss.holes.splice(round.boss.holes.indexOf(h), 1)
    }
  }

  // Rakiety lecą do bossa
  for (const r of round.boss.rockets.slice()) {
    const target = b.position.clone().add(new THREE.Vector3(0, 3, 0))
    const dir = target.clone().sub(r.mesh.position)
    if (dir.length() < 2) {
      // TRAFIONY!
      scene.remove(r.mesh)
      round.boss.rockets.splice(round.boss.rockets.indexOf(r), 1)
      explosion(target)
      round.boss.hp = Math.max(0, round.boss.hp - ROCKET_DAMAGE)
      round.boss.flash = 1
      if (round.boss.hp > 0) showMessage(`🚀💥 Trafiony! Boss ma jeszcze ${round.boss.hp} życia!`, 2)
      else return bossDefeated()
      continue
    }
    r.speed += 40 * dt
    r.mesh.position.addScaledVector(dir.normalize(), r.speed * dt)
    r.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
  }

  // Pasek życia bossa
  const bar = Math.round((round.boss.hp / BOSS_HP) * 20)
  document.getElementById('boss')!.innerHTML =
    `👑 BOSS: ${round.boss.hp} / ${BOSS_HP}<br><span style="color:#b04dff">${'█'.repeat(bar)}</span>` +
    `<span style="color:#444">${'█'.repeat(20 - bar)}</span>` +
    (round.points >= ROCKET_COST
      ? '<br>🚀 Rakieta gotowa! Naciśnij <b>B</b>!'
      : `<br>🚀 Rakieta: ${round.points} / ${ROCKET_COST} duszków`)
}

function explosion(position: THREE.Vector3) {
  const ball2 = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 16), burnMaterial)
  ball2.position.copy(position)
  scene.add(ball2)
  effects.push({ mesh: ball2, timer: 0.6, grow: true })
}

function bossDefeated() {
  if (!round.boss) return
  explosion(round.boss.mesh.position.clone().add(new THREE.Vector3(0, 3, 0)))
  endBoss()
  endHunt()
  round.state = 'question'
  velocity.set(0, 0, 0)
  prompt.innerHTML =
    `🏆👑 POKONAŁEŚ BOSSA! 👑🏆<br>Jesteś mistrzem!<br><br>` +
    `<b>A</b> — zagraj od nowa od poziomu 1<br><b>B</b> — walcz z bossem jeszcze raz`
  prompt.style.display = 'block'
}

function updateEffects(dt: number) {
  for (const e of effects.slice()) {
    e.timer -= dt
    if (e.grow) e.mesh.scale.multiplyScalar(1 + dt * 6) // wybuch rośnie
    if (e.timer <= 0) {
      scene.remove(e.mesh)
      e.mesh.geometry.dispose()
      effects.splice(effects.indexOf(e), 1)
    }
  }
}
export { startBoss, endBoss, clearHolesNearStart, updateEffects, updateBoss }
