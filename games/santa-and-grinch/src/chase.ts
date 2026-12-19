import { remainingHearts, chaseOver } from './rules.ts'
import { $ } from './scene.ts'
import { round } from './round.ts'
import { sleigh, feet, monster, bomb, bot } from './characters.ts'
import { beam, warning } from './hazards.ts'
import { drive } from './navigation.ts'

const title = $('main'),
  hint = $('span')
function leap() {
  if (round.state === 'end') {
    location.reload()
    return
  }
  if (!round.jump) round.jump = 1
}
function update(dt: number) {
  round.time += dt
  round.jump = Math.max(0, round.jump - dt)
  sleigh.position.y = 2.55 * Math.sin(round.jump * Math.PI)
  drive(dt)
  round.lead = Math.max(0, round.lead - dt * 2)
  bot.position.z = 3.8 + round.lead
  if (round.lead > 2 && round.state !== 'fire') {
    round.state = 'run'
    round.time = 0
    title.className = ''
    title.textContent = 'Trójok został w tyle!'
    hint.textContent = 'Przewaga • ' + Math.ceil(round.lead) + ' m'
    return
  }
  if (round.state === 'run') pursue(dt)
  else if (round.state === 'aim') aim()
  else if (round.state === 'fire' && round.time > 0.55) finishAttack()
}
function pursue(dt: number) {
  if (round.lead > 0) {
    title.textContent = ''
    hint.textContent = 'Klikaj czerwone domki!'
  }
  bot.position.x += (sleigh.position.x - bot.position.x) * (1 - Math.exp(-5 * dt))
  if (round.time > 2.5) {
    round.state = 'aim'
    round.time = 0
    round.target = 0
    warning.position.x = beam.position.x = bot.position.x = round.target
    title.className = 'alert'
    round.kind = ['laser', 'bomb', 'monster', 'laser', 'monster', 'bomb'][round.attack++ % 6]
    title.textContent =
      round.kind === 'laser'
        ? 'Uważaj, Zielony Trójok strzela laserem!'
        : round.kind === 'bomb'
          ? 'Bomba! Skręć w bok!'
          : 'Potworek! Przygotuj skok!'
    hint.textContent = 'Przygotuj skok!'
  }
}
function aim() {
  const duration = 2.1 - round.dodges * 0.06
  const t = Math.min(1, round.time / duration)
  if (round.kind === 'bomb') bomb.position.set(round.target, 1 + 5 * Math.sin(Math.PI * t), 3.8 * (1 - t))
  if (round.kind === 'monster') {
    monster.position.set(
      sleigh.position.x,
      Math.max(0, 2.4 * Math.sin(t * Math.PI * 2)),
      -11 * Math.sin(t * Math.PI) + 3.8 * (1 - t),
    )
    feet.forEach((f, i) => (f.position.z = 0.15 + 0.29 * Math.sin(round.time * 20 + i * Math.PI)))
  }
  if (duration - round.time < 0.72) {
    title.textContent = 'Teraz! Skacz!'
    hint.textContent = 'Naciśnij spację'
  }
  if (t < 1) return
  round.state = 'fire'
  round.time = 0
  const hit = sleigh.position.y < 1.25
  if (hit) round.hp = remainingHearts(round.hp, round.kind)
  else {
    round.dodges++
    round.lead = 8
  }
  $('b').textContent = '♥'.repeat(round.hp) + '♡'.repeat(3 - round.hp)
  $('output').textContent = round.dodges + ' / 10'
  title.className = ''
  title.textContent = hit ? (round.kind === 'monster' ? '−2 serca!' : '−1 serce!') : 'Dobry unik!'
}
function finishAttack() {
  round.time = 0
  round.state = !chaseOver(round.hp, round.dodges) ? 'run' : 'end'
  hint.textContent = 'Klikaj czerwone domki!'
  title.textContent = round.state === 'run' ? '' : round.hp ? 'Udało się uciec! 🎁' : 'Trójok cię dogonił!'
  if (round.state === 'end') hint.textContent = 'Spacja • Zagraj ponownie'
}
export { leap, update }
