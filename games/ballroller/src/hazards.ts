import { ouch } from './progress.ts'
import { RADIUS, tmpPoint, LASER_CYCLE, LASER_ON, lavaMaterial, pointsNeeded } from './materials.ts'
import { ball, showMessage, onTile, velocity } from './player.ts'
import { round } from './round.ts'
import { placeGhost } from './track.ts'

// ---------- LASERY ----------
function updateLasers(time: number) {
  for (const l of round.level.lasers) {
    let on
    if (l.tall) {
      // Wysoki laser świeci cały czas, dopóki nie wyłączysz go klapką
      on = l.active
      l.emitterMaterial.emissiveIntensity = on ? 2 : 0
      l.emitterMaterial.color.set(on ? 0x550000 : 0x333333)
    } else {
      const t = (time + l.delay) % LASER_CYCLE
      on = t < LASER_ON
      const warning = t > LASER_CYCLE - 1 // sekunda ostrzeżenia: kulka mruga
      l.emitterMaterial.emissiveIntensity = on ? 3 : warning ? (Math.sin(time * 30) > 0 ? 2 : 0.2) : 0.2
    }
    for (const beam of l.beams) beam.visible = on

    // Czy laser trafił niebieską kulkę?
    if (on) {
      for (const line of l.lines) {
        const p = line.closestPointToPoint(ball.position, true, tmpPoint)
        if (p.distanceTo(ball.position) < RADIUS + 0.12) {
          ouch('Au! Laser! 💥 Wracasz na start!')
          return
        }
      }
    }
  }
}

// ---------- KLAPKI ----------
function updatePlates() {
  for (const p of round.level.plates) {
    if (p.pressed || ball.position.y > RADIUS + 0.3) continue
    if (Math.abs(ball.position.x - p.x) < 2.5 && Math.abs(ball.position.z - p.z) < 2.5) {
      p.pressed = true
      p.material.color.set(0x22cc44)
      p.material.emissive.set(0x115522)
      p.mesh.position.y = 0.02 // klapka się wciska
      for (const l of p.lasers) l.active = false
      showMessage('Klik! ✅ Wysokie lasery wyłączone!', 2)
    }
  }
}

// ---------- LAWA ----------
function updateLava(time: number) {
  lavaMaterial.emissiveIntensity = 0.8 + Math.sin(time * 4) * 0.4 // lawa bulgocze
  if (ball.position.y > RADIUS + 0.2) return // w powietrzu lawa nie parzy
  for (const lava of round.level.lavaTiles) {
    if (onTile(lava)) {
      ouch('Gorąco! Lawa! 🔥 Wracasz na start!')
      return
    }
  }
}

// ---------- DUSZKI: latają, a jak na nie wskoczysz — dostajesz punkt ----------
function updateGhosts(time: number, dt: number) {
  for (const g of round.level.ghosts) {
    if (!g.alive) {
      // Po chwili w innym miejscu pojawia się nowy duszek
      g.respawn -= dt
      if (g.respawn <= 0) {
        placeGhost(round.level, g)
        g.alive = true
        g.grow = 0
        g.mesh.visible = true
      }
      continue
    }
    // Duszek powoli lata w kółko i podskakuje
    g.grow = Math.min(1, g.grow + dt) // nowy duszek "wyrasta" z ziemi
    g.mesh.scale.setScalar(g.grow)
    g.mesh.position.set(
      g.home.x + Math.sin(time * 0.5 + g.phase) * 2,
      0.05 + Math.sin(time * 3 + g.phase) * 0.05,
      g.home.z + Math.cos(time * 0.4 + g.phase) * 2,
    )

    // Czy kulka spada z góry na duszka?
    const dx = ball.position.x - g.mesh.position.x
    const dz = ball.position.z - g.mesh.position.z
    const bottom = ball.position.y - RADIUS
    if (g.grow === 1 && Math.hypot(dx, dz) < 0.85 && velocity.y < 0 && bottom > 0.35 && bottom < 1.0) {
      g.alive = false
      g.mesh.visible = false
      g.respawn = 5
      round.points++
      velocity.y = 7 // kulka odbija się od duszka jak od trampoliny
      showMessage(
        round.points === pointsNeeded()
          ? `👻 +1! Masz ${round.points}! Możesz jechać na metę! 🏁`
          : '👻 +1 punkt!',
        1.2,
      )
    }
  }
  document.getElementById('points')!.textContent =
    pointsNeeded() > 0 ? `👻 Punkty: ${round.points} / ${pointsNeeded()}` : `👻 Punkty: ${round.points}`
}
export { updateGhosts, updateLava, updatePlates, updateLasers }
