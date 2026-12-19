import { expansionStart } from './levels.ts'
import { refresh, paintBlocks } from './shop.ts'
import { footer, header, mine, shop } from './mine.ts'
import { canvas, status, camera, edges, logo, menu, button, shortcut } from './scene.ts'
import { spawnZombie } from './combat.ts'
import { round } from './round.ts'
import { owned } from './equipment.ts'
import { saved as initialSave } from './save.ts'
import { inventory } from './inventory.ts'

function startGame() {
  menu.hidden = true
  logo.visible = false
  mine.visible = true
  edges.forEach((edge) => (edge.visible = false))
  camera.position.set(0, 34, 146)
  camera.lookAt(0, 0, 0)
  paintBlocks()
  spawnZombie()
  header.hidden = footer.hidden = status.hidden = false
  canvas.style.cursor = 'crosshair'
  footer.innerText = 'Kliknij skałę ⛏️ lub zombie 🏹'
  refresh()
}

button.onclick = startGame
shortcut.style.cssText = 'display:block;font-size:clamp(14px,2.4vh,22px);margin:2.5vh auto 0'
button.after(shortcut)
shortcut.innerText = '💎 Start od poziomu 20'
shortcut.onclick = () => {
  round.level = expansionStart - 1
  round.power = 60
  round.damage = 30
  round.life = round.maxLife = 20
  startGame()
}
const saved = initialSave
if (saved) {
  button.innerText = '▶ GRAJ • ' + (saved.level + 1)
  shortcut.innerText = 'Nowa gra'
  shortcut.onclick = () => {
    if (confirm('Zacząć od początku i zastąpić zapis?')) startGame()
  }
  button.onclick = () => {
    ;({
      level: round.level,
      cash: round.cash,
      power: round.power,
      damage: round.damage,
      maxLife: round.maxLife,
      life: round.life,
      boughtBow: round.boughtBow,
      ammo: round.ammo,
      distance: round.distance,
    } = saved)
    saved.inventory.forEach((amount, i) => (inventory[i] = amount))
    saved.owned.forEach((type) => owned.add(type))
    startGame()
  }
}
if (sessionStorage.getItem('restartMine')) {
  sessionStorage.removeItem('restartMine')
  button.click()
}
header.querySelector('button')!.onclick = () => shop.showModal()
