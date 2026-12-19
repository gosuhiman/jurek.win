import { sparks } from '../../../graphics/particles.ts'
// Pociski potworow: bomby (leca lukiem i wybuchaja) i naboje bossa (leca prosto).
import * as THREE from 'three'
import { game } from './state.ts'
import { makeBox, makeGlowBox } from './helpers.ts'
import { player } from './hero.ts'
import { canBeHurt, hitPlayer } from './health.ts'
import { playBoom } from './audio.ts'

// ---------- Bomby ----------
const BOMB_DAMAGE = 3 // ile serc zabiera bomba
const BOMB_FLY_TIME = 1.2 // ile sekund leci bomba
const BOMB_RADIUS = 2.5 // jak duzy jest wybuch

// Bomba: czarny klocek z czerwonym lontem
export function makeBomb() {
  const bomb = new THREE.Group()
  bomb.add(makeBox(0.4, 0.4, 0.4, 0x111111))
  const fuse = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.18, 0.1),
    new THREE.MeshBasicMaterial({ color: 0xff1744 }),
  )
  fuse.position.y = 0.28
  const flare = sparks(THREE, 'lava', 12)
  flare.scale.set(0.25, 0.36, 0.25)
  fuse.add(flare)
  bomb.add(fuse)
  return bomb
}

// Potwor rzuca bombe tam, gdzie teraz stoi bohater. Mozna uciec!
export function throwBomb(monster: THREE.Group) {
  const mesh = makeBomb()
  mesh.position.set(monster.position.x, monster.position.y + 1.6, monster.position.z)
  game.current.group.add(mesh)
  game.current.bombs.push({
    mesh,
    time: 0,
    blast: 0,
    fromX: monster.position.x,
    fromY: monster.position.y + 1.6,
    fromZ: monster.position.z,
    toX: player.position.x,
    toZ: player.position.z,
  })
}

export function updateBombs(dt: number) {
  const world = game.current
  for (const bomb of world.bombs) {
    if (bomb.blast > 0) {
      // Wybuch rosnie i znika
      bomb.blast -= dt
      const grow = 1 - Math.max(0, bomb.blast) / 0.3
      bomb.mesh.scale.setScalar(0.3 + grow * 0.7)
      if (bomb.mesh instanceof THREE.Mesh) bomb.mesh.material.opacity = 0.8 * (1 - grow)
      if (bomb.blast <= 0) {
        world.group.remove(bomb.mesh)
        bomb.gone = true
      }
      continue
    }
    bomb.time += dt
    const t = Math.min(1, bomb.time / BOMB_FLY_TIME)
    // Bomba leci lukiem
    bomb.mesh.position.set(
      bomb.fromX + (bomb.toX - bomb.fromX) * t,
      bomb.fromY * (1 - t) + Math.sin(t * Math.PI) * 4,
      bomb.fromZ + (bomb.toZ - bomb.fromZ) * t,
    )
    bomb.mesh.rotation.x += dt * 8
    if (t < 1) continue

    // Bum! Bomba zamienia sie w pomaranczowy wybuch
    world.group.remove(bomb.mesh)
    const size = BOMB_RADIUS * 2
    bomb.mesh = new THREE.Mesh(
      new THREE.BoxGeometry(size, size, size),
      new THREE.MeshBasicMaterial({ color: 0xff9100, transparent: true, opacity: 0.8 }),
    )
    const debris = sparks(THREE, 'lava', 70)
    debris.scale.set(size, size, size)
    bomb.mesh.add(debris)
    bomb.mesh.position.set(bomb.toX, 0.5, bomb.toZ)
    bomb.mesh.scale.setScalar(0.3)
    world.group.add(bomb.mesh)
    bomb.blast = 0.3
    playBoom()
    const dist = Math.hypot(player.position.x - bomb.toX, player.position.z - bomb.toZ)
    if (dist < BOMB_RADIUS && player.position.y < 2.5 && canBeHurt()) hitPlayer(BOMB_DAMAGE)
  }
  world.bombs = world.bombs.filter((bomb) => !bomb.gone)
}

// ---------- Naboje ----------
const BULLET_DAMAGE = 5 // ile serc zabiera naboj bossa
const BULLET_SPEED = 10 // jak szybko leci naboj

// Naboj leci prosto tam, gdzie stal bohater. Mozna odskoczyc!
export function shootBullet(monster: THREE.Group) {
  const mesh = makeGlowBox(0.5, 0.5, 0.5, 0xff9100)
  mesh.position.set(
    monster.position.x,
    monster.position.y + 1.3 * monster.userData.type.size,
    monster.position.z,
  )
  const dx = player.position.x - mesh.position.x
  const dy = player.position.y + 1 - mesh.position.y
  const dz = player.position.z - mesh.position.z
  const length = Math.hypot(dx, dy, dz) || 1
  game.current.group.add(mesh)
  game.current.bullets.push({
    mesh,
    life: 6,
    vx: (dx / length) * BULLET_SPEED,
    vy: (dy / length) * BULLET_SPEED,
    vz: (dz / length) * BULLET_SPEED,
  })
  playBoom()
}

export function updateBullets(dt: number) {
  const world = game.current
  for (const bullet of world.bullets) {
    bullet.life -= dt
    bullet.mesh.position.x += bullet.vx * dt
    bullet.mesh.position.y += bullet.vy * dt
    bullet.mesh.position.z += bullet.vz * dt
    bullet.mesh.rotation.x += dt * 6
    bullet.mesh.rotation.y += dt * 6
    const dist = Math.hypot(
      bullet.mesh.position.x - player.position.x,
      bullet.mesh.position.y - (player.position.y + 1),
      bullet.mesh.position.z - player.position.z,
    )
    let gone = bullet.life <= 0 || bullet.mesh.position.y < -0.5
    if (dist < 1) {
      gone = true // tarcza i chwila spokoju zatrzymuja naboj
      if (canBeHurt()) hitPlayer(BULLET_DAMAGE)
    }
    if (gone) {
      world.group.remove(bullet.mesh)
      bullet.gone = true
    }
  }
  world.bullets = world.bullets.filter((bullet) => !bullet.gone)
}
