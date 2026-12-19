import { DISINTEGRATION_LEVELS, BOSS_LEVELS, LEVELS } from './levels.ts'
import * as THREE from 'three'
import { round } from './round.ts'
import { camera, scene } from './scene.ts'
import { setHelpers, removeHelpers } from './helpers.ts'
import { startBoss, endBoss, clearHolesNearStart } from './boss.ts'
import { startHunt, endHunt } from './hunt.ts'
import { buildLevel } from './track.ts'
import { sharedGeometries, roadGeometry, RADIUS, pointsNeeded } from './materials.ts'
import { velocity, ball, showMessage, prompt, onTile } from './player.ts'

// Usuwa stary poziom i buduje nowy
function loadLevel(index: number) {
  if (round.level) {
    scene.remove(round.level.group)
    round.level.group.traverse((o) => {
      if (o instanceof THREE.InstancedMesh) o.dispose()
      if (o instanceof THREE.Mesh && o.geometry !== roadGeometry && !sharedGeometries.has(o.geometry))
        o.geometry.dispose()
    })
  }
  endHunt()
  endBoss()
  round.levelIndex = index
  round.level = buildLevel(LEVELS[index])
  round.level.boss = BOSS_LEVELS.includes(index + 1)
  document.getElementById('level')!.textContent = round.level.boss ? '👑 BOSS 👑' : `Poziom ${index + 1}`
  round.points = 0
  round.finishArmed = true
  goToStart()
  // Poziom z dezintegracją: polowanie trwa cały czas
  if (DISINTEGRATION_LEVELS.includes(index + 1)) startHunt(true)
  removeHelpers()
  if (round.level.boss) {
    startBoss()
    if (round.helperCount) setHelpers(round.helperCount) // pomocnicy zostają, jak walka zaczyna się od nowa
  } else {
    round.helperCount = 0
  }
  camera.position.set(round.level.startPos.x, 6, round.level.startPos.z + 10)
}

// Powrót na start: wszystko na torze wraca jak na początku (klapki i wysokie lasery też)
function goToStart() {
  ball.position.set(round.level.startPos.x, RADIUS, round.level.startPos.z)
  velocity.set(0, 0, 0)
  round.raceTime = 0
  for (const p of round.level.plates) {
    p.pressed = false
    p.material.color.set(0xffcc00)
    p.material.emissive.set(0x664400)
    p.mesh.position.y = 0.1
  }
  for (const l of round.level.lasers) l.active = true
  clearHolesNearStart()
}

function ouch(text: string) {
  if (round.boss) {
    // Zginąłeś przy bossie — walka od nowa, a mapa czysta, bez dziur!
    loadLevel(round.levelIndex)
    showMessage(text.replace('Wracasz na start!', 'Walka z bossem od nowa!'), 2.5)
    return
  }
  goToStart()
  showMessage(text, 2)
}

// ---------- META I PYTANIE O TELEPORT ----------
function checkFinish() {
  if (round.state !== 'play' || !round.level.finishTile) return
  if (!onTile(round.level.finishTile)) {
    round.finishArmed = true
    return
  }
  if (!round.finishArmed || (round.hunt && !round.hunt.forever)) return
  round.finishArmed = false

  // Za mało punktów? Włącza się polowanie! (a na poziomie z dezintegracją ono już trwa)
  if (round.points < pointsNeeded() && round.hunt) {
    showMessage(`Za mało punktów! (${round.points}/${pointsNeeded()}) Zbierz więcej duszków! 👻`, 3)
    return
  }
  if (round.points < pointsNeeded()) {
    startHunt()
    showMessage(`Za mało punktów! (${round.points}/${pointsNeeded()}) 👻 Duszki cię gonią!`, 3)
    return
  }

  round.state = 'question'
  velocity.set(0, 0, 0)
  endHunt() // na mecie duszki przestają strzelać
  const isLast = round.levelIndex === LEVELS.length - 1
  const nextIsBoss = BOSS_LEVELS.includes(round.levelIndex + 2)
  prompt.innerHTML = nextIsBoss
    ? `🏁 META! Czas: ${round.raceTime.toFixed(1)} s<br><br>👑 Chcesz się teleportować do BOSSA? 👑<br><br>` +
      `<b>A</b> — tak, walczę z bossem! ⚔️<br><b>B</b> — nie, zacznij od początku`
    : isLast
      ? `🏆 META! Przeszedłeś WSZYSTKIE poziomy! Czas: ${round.raceTime.toFixed(1)} s<br><br>` +
        `<b>A</b> — zagraj jeszcze raz od poziomu 1<br><b>B</b> — zacznij ten poziom od początku`
      : `🏁 META! Czas: ${round.raceTime.toFixed(1)} s<br><br>Chcesz się teleportować do kolejnego poziomu?<br><br>` +
        `<b>A</b> — tak, teleport! ✨<br><b>B</b> — nie, zacznij od początku`
  prompt.style.display = 'block'
}

function answer(choice: string) {
  prompt.style.display = 'none'
  round.state = 'play'
  if (choice === 'A') {
    const next = (round.levelIndex + 1) % LEVELS.length
    loadLevel(next)
    showMessage(
      round.level.boss
        ? '👑 BOSS! Jedź do przodu i zbieraj duszki na rakiety! 🚀'
        : `✨ Teleport! Poziom ${next + 1} ✨`,
      3,
    )
  } else if (round.level.boss) {
    loadLevel(round.levelIndex) // walka z bossem od nowa
  } else {
    goToStart()
    if (DISINTEGRATION_LEVELS.includes(round.levelIndex + 1)) startHunt(true)
  }
}
export { ouch, loadLevel, answer, goToStart, checkFinish }
