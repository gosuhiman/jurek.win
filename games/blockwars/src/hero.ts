import * as THREE from 'three'
import { game } from './state.ts'
import { keys, fast } from './keys.ts'
import { isInWater, keepOnMap, pushOutOfObstacles, WATER_DEPTH } from './ground.ts'
import { hitPlayer } from './health.ts'
import { showPower, showMessage } from './hud.ts'
import { damageMonster } from './monsters/damage.ts'
import { armL, armR, legL, legR, player } from './heroModel.ts'
export { player, equipSword, showBubble } from './heroModel.ts'
// ---------- Ruch ----------
const SPEED = 6 // jak szybko biega
const JUMP = 8 // jak wysoko skacze
const GRAVITY = 20 // jak mocno ciagnie w dol
const SWIM_SPEED = 3.5 // jak szybko plywa
const FAST_BOOST = 1.8 // ile razy szybciej po dwoch szybkich kliknieciach
const SUPER_JUMP = 17 // jak mocny jest super skok (zwykly to 8)
const FLY_TIME = 10 // ile sekund latasz po wypiciu mikstury
const FLY_MAX_HEIGHT = 14 // jak wysoko mozna wleciec
let walkTime = 0 // do machania rekami i nogami
let swing = 0
let spaceHeld = false
let flyShown = 0

// Stawia bohatera na ziemi w podanym miejscu
export function putHeroAt(x: number, z: number) {
  player.position.set(x, 0, z)
  game.velocityY = 0
  game.onGround = true
}

// Wypij miksture i lataj
export function drinkPotion() {
  if (game.potions <= 0 || game.flyTimer > 0) return
  game.potions -= 1
  game.flyTimer = FLY_TIME
  game.velocityY = 0
  showMessage('Latasz! Trzymaj Spację, żeby lecieć w górę.')
  showPower()
}

export function updateHero(dt: number) {
  // Po zlapaniu bohater chwile mruga i jest bezpieczny
  if (game.safeTimer > 0) {
    game.safeTimer -= dt
    player.visible = game.safeTimer <= 0 || Math.floor(game.safeTimer * 10) % 2 === 0
  }

  let dx = 0
  let dz = 0
  if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1
  if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1
  if (keys.has('ArrowUp') || keys.has('KeyW')) dz -= 1
  if (keys.has('ArrowDown') || keys.has('KeyS')) dz += 1

  const flyingNow = game.flyTimer > 0
  const swimming = isInWater(player.position) && !flyingNow
  const moving = dx !== 0 || dz !== 0
  const isFast = fast.key !== null && keys.has(fast.key)

  if (moving) {
    const len = Math.hypot(dx, dz)
    const speed = (swimming ? SWIM_SPEED : SPEED) * (isFast ? FAST_BOOST : 1)
    player.position.x += (dx / len) * speed * dt
    player.position.z += (dz / len) * speed * dt
    player.rotation.y = Math.atan2(dx, dz) // patrzy tam, gdzie idzie
    walkTime += dt * (isFast ? 18 : 12)
    swing = Math.sin(walkTime) * 0.8
  } else {
    swing *= 0.8 // staje spokojnie
  }

  if (swimming) {
    // Plynie: kladzie sie na wodzie, macha rekami w kolko i kopie nogami
    const tilt = moving ? 1.1 : 0.15
    player.rotation.x += (tilt - player.rotation.x) * Math.min(1, dt * 8)
    if (!moving) walkTime += dt * 3 // spokojnie utrzymuje sie na wodzie
    armL.rotation.x = moving ? -walkTime * 0.6 : Math.sin(walkTime) * 0.5 - 1.2
    armR.rotation.x = moving ? -walkTime * 0.6 + Math.PI : -Math.sin(walkTime) * 0.5 - 1.2
    legL.rotation.x = Math.sin(walkTime * 1.5) * 0.4
    legR.rotation.x = -Math.sin(walkTime * 1.5) * 0.4
  } else {
    player.rotation.x += (0 - player.rotation.x) * Math.min(1, dt * 10)
    legL.rotation.x = swing
    legR.rotation.x = -swing
    armL.rotation.x = -swing
    armR.rotation.x = swing
  }

  // Cios: prawa reka leci do przodu
  punchWait -= dt
  if (punchTimer > 0) {
    punchTimer -= dt
    // Z mieczem reka robi zamach z gory na dol
    armR.rotation.x = game.hasSword ? -2.7 + (1 - Math.max(0, punchTimer) / 0.2) * 1.9 : -1.7
  }

  // Nie spadamy z mapy
  keepOnMap(player.position)
  if (player.position.y < 9) pushOutOfObstacles(player.position, 0.4) // wysoko w gorze przelatujesz nad wszystkim
  if (player.position.y < 2) checkCacti()

  // Skok
  const floorY = swimming ? WATER_DEPTH : 0 // w wodzie postac sie zanurza
  const spaceDown = keys.has('Space')
  if (flyingNow) {
    // Latanie: Spacja = w gore, bez Spacji powoli opadasz
    game.flyTimer -= dt
    game.velocityY = 0
    game.onGround = false
    player.position.y = THREE.MathUtils.clamp(
      player.position.y + (spaceDown ? 6 : -1.5) * dt,
      0,
      FLY_MAX_HEIGHT,
    )
    armL.rotation.z = -1.3 // rece na boki jak skrzydla
    armR.rotation.z = 1.3
    if (Math.ceil(game.flyTimer) !== flyShown) {
      flyShown = Math.ceil(game.flyTimer)
      showPower()
    }
  } else {
    armL.rotation.z = 0
    armR.rotation.z = 0
  }
  if (!flyingNow && spaceDown && game.onGround) {
    if (game.superJumps > 0 && !spaceHeld) {
      // Super skok az do sufitu! Po nim nastepny cios jest podwojny.
      game.velocityY = SUPER_JUMP
      game.superJumps -= 1
      game.doubleHit = true
      showPower()
    } else {
      game.velocityY = swimming ? JUMP * 0.6 : JUMP // z wody skacze sie nizej
    }
    game.onGround = false
  }
  spaceHeld = spaceDown
  if (!flyingNow) {
    game.velocityY -= GRAVITY * dt
    player.position.y += game.velocityY * dt
  }
  if (!flyingNow && player.position.y <= floorY) {
    player.position.y = floorY
    game.velocityY = 0
    game.onGround = true
  }
}

// ---------- Kaktusy ----------
const CACTUS_DAMAGE = 5 // ile serc zabiera kaktus

// Jesli bohater dotknie kaktusa, traci serca i odskakuje
function checkCacti() {
  if (game.safeTimer > 0) return
  for (const cactus of game.current.cacti) {
    const dx = player.position.x - cactus.x
    const dz = player.position.z - cactus.z
    if (Math.abs(dx) < 0.9 && Math.abs(dz) < 0.9) {
      hitPlayer(CACTUS_DAMAGE)
      const dist = Math.hypot(dx, dz) || 1
      player.position.x += (dx / dist) * 1.5
      player.position.z += (dz / dist) * 1.5
      pushOutOfObstacles(player.position, 0.4)
      return
    }
  }
}

// ---------- Cios ----------
const PUNCH_DAMAGE = 2 // ile serc zabiera Twoj cios bez miecza
const PUNCH_RANGE = 3 // jak daleko siega cios
const PUNCH_WAIT = 0.35 // ile sekund miedzy ciosami
let punchTimer = 0 // ile jeszcze trwa machniecie reka
let punchWait = 0 // ile trzeba poczekac do nastepnego ciosu

// Cios: bije najblizszego potwora, jesli jest blisko
export function punch() {
  if (punchWait > 0) return
  punchWait = PUNCH_WAIT
  punchTimer = 0.2

  let target: THREE.Group | null = null
  let targetDist = PUNCH_RANGE
  for (const monster of game.current.monsters) {
    if (monster.userData.dying) continue
    const dist = Math.hypot(monster.position.x - player.position.x, monster.position.z - player.position.z)
    const tooHigh = Math.abs(monster.position.y - player.position.y) > 3 // za wysoko albo za nisko
    if (dist < targetDist && !tooHigh) {
      target = monster
      targetDist = dist
    }
  }
  if (!target) return

  const toX = target.position.x - player.position.x
  const toZ = target.position.z - player.position.z
  player.rotation.y = Math.atan2(toX, toZ) // odwraca sie do potwora

  let baseDamage = game.hasSword ? game.swordDamage : PUNCH_DAMAGE
  // Miecz dzungli: cios w podskoku jest duzo mocniejszy
  if (game.jumpDamage > 0 && !game.onGround) baseDamage = Math.max(baseDamage, game.jumpDamage)
  // Po super skoku cios zabiera 2 razy wiecej (jeden raz)
  const damage = baseDamage * (game.doubleHit ? 2 : 1)
  if (game.doubleHit) {
    game.doubleHit = false
    showPower()
  }
  damageMonster(target, damage, player.position.x, player.position.z, 2.5)
}
