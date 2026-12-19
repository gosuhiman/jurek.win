import { BOSS_LEVELS } from './levels.ts'
import { showMessage, prompt } from './player.ts'
import { setHelpers } from './helpers.ts'
import { round } from './round.ts'
import { fireRocket } from './rockets.ts'
import { answer, loadLevel } from './progress.ts'

// ---------- KLAWISZE ----------
const keys: Record<string, boolean> = {}
addEventListener('keydown', (e) => {
  keys[e.code] = true
  // Na mecie: odpowiedź A albo B (trzeba nacisnąć klawisz od nowa, nie przytrzymać)
  if (round.state === 'question' && !e.repeat) {
    if (e.code === 'KeyA') answer('A')
    if (e.code === 'KeyB') answer('B')
    return // ten klawisz był odpowiedzią — nie strzelaj nim rakietą
  }
  if (e.code === 'KeyB' && !e.repeat && round.state === 'play' && round.boss) fireRocket()
  // Cyfry 2–9 przy bossie = tyle kulek-pomocników! 🟢
  if (round.boss && !e.repeat && e.key >= '2' && e.key <= '9' && e.key.length === 1) {
    setHelpers(Number(e.key))
    showMessage(`🟢 Masz ${e.key} pomocników! Pomogą ci pokonać bossa!`, 2)
  }
})

addEventListener('keyup', (e) => (keys[e.code] = false))
// TAJNY KLAWISZ JURKA 🤫 — naciśnij P, a przeniesiesz się od razu do BOSSA!
addEventListener('keydown', (e) => {
  if (e.code === 'KeyP' && !e.repeat) {
    prompt.style.display = 'none'
    round.state = 'play'
    loadLevel(BOSS_LEVELS[0] - 1)
    showMessage('🤫 Tajny klawisz! BOSS! 👑', 2.5)
  }
})

// TAJNY KLAWISZ JURKA 🤫 — naciśnij N, a przeskoczysz od razu na poziom 5!
addEventListener('keydown', (e) => {
  if (e.code === 'KeyN' && !e.repeat) {
    prompt.style.display = 'none'
    round.state = 'play'
    loadLevel(4)
    showMessage('🤫 Tajny klawisz! Poziom 5! ⚡', 2.5)
  }
})
export { keys }
