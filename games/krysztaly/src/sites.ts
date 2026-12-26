import * as T from 'three'
import { robot, tower } from './modern.ts'
import { box, group, house, person } from './art.ts'
import { part, oval } from './models.ts'
import { ores } from './minerals.ts'
import { crystalSpot } from './rules.ts'
import { enemy } from './map.ts'
import type { Round } from './game.ts'

export function sites(scene: T.Scene, bridge: T.Group, fire: T.Group, modern = false) {
  const unit = modern ? robot : person
  const boat = group(scene, 3.54, 2.4)
  box(boat, 0x84472b, 0, -0.17, 0, 0.79, 0.19, 1.86)
  for (const s of [-1, 1]) {
    box(boat, 0x99512c, s * 0.4, 0, 0, 0.12, 0.43, 1.93).rotation.z = -s * 0.18
    box(boat, 0x84472b, 0, 0, s * 0.95, 0.94, 0.46, 0.14).rotation.x = s * 0.29
    box(boat, 0xe29b50, 0, 0.11, s * 0.49, 0.87, 0.13, 0.28)
  }
  const squad: ReturnType<typeof person>[] = []
  const invader = unit(scene, true)
  invader.log.visible = false
  const raidBoat = boat.clone()
  scene.add(raidBoat)
  const mine = group(scene, -0.1, 4.35)
  for (let i = 0; i < 6; i++)
    oval(mine, 0x788494, Math.cos(i) * 0.67, 0.42, Math.sin(i) * 0.45, 0.65, 0.6 + i * 0.12, 0.72, true)
  box(mine, 0x211c28, 0, 0.54, 1, 0.97, 1.1, 0.22)
  for (const s of [-1, 1]) {
    box(mine, 0x84472b, s * 0.51, 0.6, 1.15, 0.18, 1.2, 0.25)
    box(mine, 0x604432, s * 0.32, 0.06, 1.68, 0.09, 0.1, 1.44)
  }
  box(mine, 0xb8723c, 0, 1.17, 1.15, 1.4, 0.22, 0.28)
  const rival = group(scene, enemy.x, enemy.z)
  const gem = part(rival, new T.OctahedronGeometry(0.8), 0xff3855, 0, 1.2, 0)
  gem.material.emissive.setHex(0xb80732)
  gem.scale.y = 1.5
  const homes: ReturnType<typeof house>[] = []
  const guards: ReturnType<typeof person>[] = []
  function addHome(i: number) {
    const h = modern ? tower(rival, true) : house(rival)
    h.root.position.set(-2.2 * (1 + (i % 4)), 0, -Math.floor(i / 4) * 2.2)
    homes.push(h)
  }
  const northBridge = bridge.clone(),
    northFire = fire.clone(),
    northMine = mine.clone(),
    northBoat = boat.clone()
  scene.add(northBridge, northFire, northMine, northBoat)
  northBridge.position.z = -11
  northMine.position.set(1.25, 0, -15)
  northFire.position.set(-2, 0, -13)
  northBoat.position.z = -13.5
  const extra: T.Group[] = []
  const second = gem.clone()
  rival.add(second)
  second.position.x = 1.6
  const logs = Array.from({ length: 20 }, (_, i) =>
    box(
      scene,
      modern ? 0x939eaf : 0xb8723c,
      -1.85,
      0.13 + Math.floor(i / 4) * 0.24,
      -0.72 + (i % 4) * 0.25,
      1.15,
      0.23,
      0.23,
    ),
  )
  const walls = Array.from({ length: 5 }, (_, i) =>
    box(scene, modern ? 0x939eaf : i % 2 ? 0x84472b : 0xb8723c, 0, 0.12 + i * 0.22, 0, 1.48, 0.21, 1.21),
  )
  return (r: Round, time: number, plot: T.Vector3) => {
    const v = r.player
    while (homes.length < r.rival.homes) addHome(homes.length)
    while (guards.length < r.rival.alive.length) guards.push(unit(scene, true))
    while (squad.length < r.raiders) squad.push(unit(scene, true))
    squad.forEach(({ root, log, spear }, i) => {
      root.visible = r.onFoot && i < r.raiders
      log.visible = spear.visible = false
      const stride = Math.sin(time * 8 + i * 2)
      const advance = Math.min(1, r.raid / 8)
      const row = Math.floor(i / 5)
      const width = Math.min(5, r.raiders - row * 5)
      root.position.set(
        ((i % 5) - (width - 1) / 2) * 0.73,
        0.07 * Math.abs(stride),
        -10 + advance * 7.25 - row * 1.04 + 0.12 * stride,
      )
      root.rotation.z = 0.09 * stride
    })
    invader.root.visible = raidBoat.visible = r.raid > 0 && !r.onFoot
    raidBoat.position.set(3.35, 0, Math.min(-1.6, -11 + r.raid * 1.25))
    invader.root.position
      .copy(raidBoat.position)
      .lerp(new T.Vector3(0.72, 0, 0), Math.max(0, Math.min(1, (r.player.defending ? 0 : r.raid - 8) / 4)))
    const building = v.jobs.find((j) => j.job === 'build')
    const trip = v.jobs.find((j) => j.job === 'cross')
    boat.visible = v.boat
    boat.position.z = trip && !v.bridge ? 0 : 2.4
    boat.position.x =
      trip && !v.bridge ? 2.91 + 1.48 * Math.min(1, trip.progress * 3, (1 - trip.progress) * 3) : 3.54
    boat.rotation.z = 0.034 * Math.sin(time * 2)
    mine.visible = v.mine || v.jobs.some((j) => j.job === 'mine')
    mine.scale.y = v.mine ? 1 : (v.jobs.find((j) => j.job === 'mine')?.progress ?? 0)
    const other = r.rival
    northBridge.visible = other.bridge
    northMine.visible = other.mine
    northFire.visible = other.fire
    northBoat.visible = other.boat && !raidBoat.visible
    while (extra.length < v.destroyed + v.backups) {
      const site = crystalSpot(extra.length + 1)
      const base = group(scene, site.x, site.z)
      part(base, new T.CylinderGeometry(0.56, 0.75, 0.32, 8), 0x514b63, 0, 0.16, 0)
      const stone = part(base, new T.OctahedronGeometry(0.58), 0x1af2ff, 0, 1.22, 0)
      stone.material = stone.material.clone()
      stone.material.emissive.setHex(0x0076cc)
      stone.scale.y = 1.45
      extra.push(base)
    }
    extra.forEach((base, i) => {
      base.visible = i + 1 >= v.destroyed && i < v.destroyed + v.backups && v.crystal > 0
      base.rotation.y = time
      const hp = i + 1 === v.destroyed ? v.crystalMax : v.reserveHp[i - v.destroyed]
      const tint = ores.find((o) => o.hp === hp)?.color
      const stone = base.children[1]
      if (stone instanceof T.Mesh && stone.material instanceof T.MeshStandardMaterial) {
        stone.material.color.setHex(tint ?? 0x1af2ff)
        stone.material.emissive.setHex(tint ?? 0x0076cc).multiplyScalar(tint ? 0.45 : 1)
        stone.scale.y = 1.45 + (hp ?? 100) / 600
      }
    })
    gem.visible = other.crystal > 0 && (other.destroyed % 2 === 0 || other.backups > 0)
    second.visible = other.crystal > 0 && (other.destroyed % 2 === 1 || other.backups > 0)
    second.rotation.y = time
    second.position.x = 1.6
    const attack = v.jobs.find((j) => j.job === 'attack' && !j.returning)
    guards.forEach(({ root, log, spear }, i) => {
      const id = other.alive[i]
      root.visible = (!!attack || (!!r.raid && i === 0)) && id !== undefined
      if (!attack && root.visible) {
        root.position.set(enemy.x + 0.85, 0, enemy.z + 1)
        log.visible = false
        spear.visible = other.spears > 0
      }
      if (!root.visible || !attack) return
      const origin = homes[id % homes.length].root.position
      root.position.set(enemy.x + origin.x, 0, enemy.z + origin.z + 0.83)
      const advance = Math.min(1, (attack.progress * (attack.duration ?? 14)) / 2)
      const swing = Math.sin(time * 8 + i)
      root.position.lerp(
        new T.Vector3(
          enemy.x + (other.destroyed % 2) * 1.6 - (i % 5) * 0.68,
          0.05 * Math.abs(swing),
          enemy.z + 1.08 - Math.floor(i / 5) * 0.68 + 0.17 * swing,
        ),
        advance,
      )
      log.visible = false
      spear.visible = i < other.spears
      spear.rotation.x = -1.52 + 0.22 * swing
      spear.position.y = 0.6
    })
    gem.rotation.y = time
    homes.forEach((h, i) => {
      h.root.visible = i < r.rival.homes && !other.removed.includes(i)
      h.window.visible = r.rival.alive.includes(i)
    })
    const blocks = (building?.progress ?? 0) * 5
    logs.forEach((l, i) => {
      l.visible = i < v.wood + (building ? 5 - Math.ceil(blocks) : 0)
    })
    walls.forEach((w, i) => {
      w.visible = i < Math.floor(blocks + 0.3)
      w.position.x = plot.x
      w.position.z = plot.z
    })
  }
}
