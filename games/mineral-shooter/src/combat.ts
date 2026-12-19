import { round } from './round.ts'
import { bow, incoming, origin, lifeFrame, lifeBar } from './equipment.ts'
import { button, menu, status, shortcut } from './scene.ts'
import { footer, header, mine, cart, zombie } from './mine.ts'
import { saveKey, saveGame } from './save.ts'

function spawnZombie() {
  round.travel = round.effect = round.duration = 0
  round.fired = false
  bow.visible = round.level >= 3 && Math.random() < 0.4
  round.maxHp = (8 + round.level * 2) * (bow.visible ? 4 : 1)
  round.hp = round.maxHp
}

function hitPlayer() {
  round.life--
  saveGame()
  footer.innerText = 'Trafienie! Życie ' + round.life + ' / ' + round.maxLife
  if (round.life > 0) return
  try {
    localStorage.removeItem(saveKey)
  } catch {}
  shortcut.hidden = true
  shortcut.style.display = 'none'
  mine.visible = false
  header.hidden = footer.hidden = status.hidden = true
  menu.hidden = false
  menu.querySelector('h1')!.innerHTML = 'KONIEC<br><span>GRY</span>'
  menu.querySelector('p')!.innerText = 'Poziom ' + (round.level + 1) + ' • ' + round.cash + ' zł'
  button.innerText = 'ZAGRAJ PONOWNIE'
  button.onclick = () => {
    sessionStorage.setItem('restartMine', 'yes')
    location.reload()
  }
}

function combat(dt: number, scale: number, direction: number) {
  lifeFrame.position.set(cart.position.x, cart.position.y + 31 * scale, 9)
  lifeFrame.scale.x = scale
  lifeBar.scale.x = (scale * round.life) / round.maxLife
  lifeBar.position.set(cart.position.x - 8.5 * (scale - lifeBar.scale.x), lifeFrame.position.y + 0.2, 10)
  if (round.shot?.target === zombie) round.travel = Math.min(round.travel, 0.999)
  if (round.hp <= 0 && round.shot?.target !== zombie) {
    footer.innerText = 'Zombie pokonany!'
    spawnZombie()
  } else if (round.travel >= 1) {
    hitPlayer()
    spawnZombie()
  }
  if (bow.visible && !round.fired && round.travel > 0.27) {
    round.fired = incoming.visible = true
    round.flight = 0
    origin.copy(zombie.position)
    origin.y += 12 * scale
  }
  if (!incoming.visible) return
  round.flight = Math.min(1, round.flight + dt / 1.4)
  incoming.position.lerpVectors(origin, cart.position, round.flight)
  incoming.position.y += 14 * scale * round.flight + 4 * Math.sin(round.flight * Math.PI)
  incoming.position.z = 14
  incoming.rotation.z = direction === 1 ? Math.PI : 0
  if (round.flight === 1) {
    incoming.visible = false
    hitPlayer()
  }
}
export { spawnZombie, combat }
