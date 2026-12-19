import { levels } from './levels.ts'
import { footer, mine } from './mine.ts'
import { round } from './round.ts'
import { owned } from './equipment.ts'
import { inventory } from './inventory.ts'

const saveKey = 'mineral-shooter-v1'
function saveGame() {
  if (!mine.visible || round.life <= 0) return
  try {
    localStorage.setItem(
      saveKey,
      JSON.stringify({
        level: round.level,
        cash: round.cash,
        inventory,
        power: round.power,
        damage: round.damage,
        maxLife: round.maxLife,
        life: round.life,
        boughtBow: round.boughtBow,
        ammo: round.ammo,
        owned: [...owned],
        distance: round.distance,
      }),
    )
  } catch {
    footer.innerText = 'Przeglądarka nie zapisała gry.'
  }
}
window.addEventListener('pagehide', saveGame)
type Save = {
  level: number
  cash: number
  power: number
  damage: number
  maxLife: number
  life: number
  boughtBow: boolean
  ammo: number
  distance: number
  inventory: number[]
  owned: number[]
}
let saved: Save | null
try {
  saved = JSON.parse(localStorage.getItem(saveKey) ?? 'null')
  if (!saved || !levels[saved.level] || !Array.isArray(saved.inventory)) saved = null
} catch {
  saved = null
}
export { saveKey, saveGame, saved }
