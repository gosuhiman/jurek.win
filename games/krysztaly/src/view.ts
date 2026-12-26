import * as T from 'three'
import { surfaces } from '../../../graphics/surfaces.ts'
import { sites } from './sites.ts'
import { blastView, concrete, robot, tower } from './modern.ts'
import { forest, originalForestSize, enemy } from './map.ts'
import { guardId, defenders, night, defaultPlot, type Spot, type Round, type Task } from './game.ts'
import { burst } from './burst.ts'
import { box, house, landscape, person, tree, group } from './art.ts'
import { oval, part } from './models.ts'
import { ores } from './minerals.ts'
import { crystalSpot } from './rules.ts'
import { glow } from './glow.ts'

function position(p: Spot) {
  return new T.Vector3(p.x, 0, p.z)
}
function pine(i: number) {
  return position(forest[i])
}
function destination(task: Task, site: T.Vector3, plots: Spot[]) {
  switch (task.job) {
    case 'pick':
      return new T.Vector3(-1.85, 0, 0.55)
    case 'crystal':
      return site.clone()
    case 'wood':
      return pine(task.target).add(new T.Vector3(0, 0, 0.68))
    case 'build':
      return site.clone()
    case 'mine':
    case 'iron':
      return new T.Vector3(0, 0, 5.6)
    case 'boat':
      return new T.Vector3(2.2, 0, 2.4)

    case 'attack':
      return position(enemy).add(new T.Vector3(0, 0, 0.8))
    case 'spear':
    case 'shovel':
      return new T.Vector3(-1.85, 0, 0.55)
    case 'recycle':
      return position(plots[task.target])
    case 'stone':
      return new T.Vector3(1, 0, 3)
    case 'fire':
      return new T.Vector3(-1.6, 0, 2.4)
    case 'fish':
      return new T.Vector3(3.1, -0.38, 1.9)
    case 'cross':
      return new T.Vector3(5.5, 0.18, 0)
    case 'bridge':
      return new T.Vector3(2.2, 0, 0)
    case 'food':
      return new T.Vector3(-4.3, 0, 1.9)
  }
}
export function createView(modern = false) {
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-8, 8, 6, -6, 0.1, 80)
  camera.position.set(0, 18, 18)
  camera.lookAt(0, 0, 0)
  const sun = new T.DirectionalLight(0xffe6bc, 2.2)
  sun.position.set(-6, 12, 5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -12, right: 12, bottom: -12, top: 12, far: 45 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.025
  const fill = new T.HemisphereLight(0xfffaff, 0xccaedf, 1.65)
  const spark = burst()
  scene.add(sun, fill, spark.cloud)
  const { bridge, fire, flame } = landscape(scene, modern)
  const pines = forest.map((p, i) =>
    modern
      ? concrete(scene, p.x, p.z)
      : tree(scene, p.x, p.z, i >= originalForestSize - 3 && i < originalForestSize),
  )
  const updateSites = sites(scene, bridge, fire, modern)
  const drawBlast = blastView(scene)
  if (modern) {
    // Use independent finishes so switching worlds preserves the forest materials.
    const alloys = new Map<number, T.MeshStandardMaterial>()
    scene.traverse((obj) => {
      if (!(obj instanceof T.Mesh) || !(obj.material instanceof T.MeshStandardMaterial)) return
      const color = obj.material.color.getHex()
      if (![0x84472b, 0xb8723c, 0x99512c, 0xe29b50, 0x604432].includes(color)) return
      if (!alloys.has(color))
        alloys.set(
          color,
          new T.MeshStandardMaterial({
            name: 'Metal',
            color: color === 0x84472b ? 0x455375 : 0x9ca9bb,
            metalness: 0.25,
            roughness: 0.5,
          }),
        )
      obj.material = alloys.get(color)
    })
  }
  const marker = part(scene, new T.RingGeometry(0.95, 1.04, 32), 0xffce33, 0, 0.04, 0)
  marker.rotation.x = -Math.PI / 2
  marker.material.emissive.setHex(0xffbb33)
  const ray = new T.Raycaster()
  function pick(x: number, y: number) {
    ray.setFromCamera(new T.Vector2(x, y), camera)
    const ground = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())!
    const hit = ray.intersectObjects(
      pines.filter((p) => p.visible),
      true,
    )[0]
    let object: T.Object3D | undefined = hit?.object ?? undefined
    while (object?.parent && object.parent !== scene) {
      const parent: T.Object3D = object.parent
      object = parent
    }
    const candidate = ray
      .intersectObjects(
        people.filter((p) => p.root.visible).map((p) => p.root),
        true,
      )
      .find((h) => h.object.visible)
    const worker = people.findIndex((p) => candidate && p.root.getObjectById(candidate.object.id))
    return {
      worker,
      ground,
      tree: pines.findIndex((p) => p === object),
      river: ground.x > 2.4 && ground.x < 4.9,
    }
  }
  const fishes = Array.from({ length: 9 }, (_, i) => {
    const f = group(scene, 2.85 + (i % 3) * 0.74, 0)
    oval(f, 0xff842d, 0, 0, 0, 0.13, 0.12, 0.32)
    oval(f, 0xffce42, 0, 0, -0.31, 0.18, 0.07, 0.12, true)
    f.position.y = -0.23
    return f
  })
  const gem = part(scene, new T.OctahedronGeometry(0.63), 0x1af2ff, 0, 1.28, 0)
  gem.scale.y = 1.6
  gem.material.emissive.setHex(0x0076cc)
  const halo = glow()
  scene.add(halo)
  halo.rotation.x = -Math.PI / 4
  for (let i = 0; i < 2; i++)
    part(
      scene,
      new T.CylinderGeometry(0.87 - i * 0.19, 0.93 - i * 0.19, 0.21, 8),
      i ? 0xffbe44 : 0x514b63,
      0,
      0.11 + i * 0.21,
      0,
    )
  const texture = surfaces(T, {
    base: 'enamel',
    palette: {
      oak: [0x84472b, 0xb8723c],
      grass: [0x90c953, 0x126951, 0x179463, 0x52bb59, 0x69af36],
      steel: [0xe5f1fc, 0x455375, 0x147dcc, 0x2773aa, 0x182743],
      rock: [0x939eaf, 0x9ca9bb, 0x788494, 0x514b63],
      ice: [0x1af2ff],
      cloth: [0x166cc7],
      brick: [0xc3432c],
      glass: [0x279fd1],
    },
  })
  const plots: ReturnType<typeof house>[] = []
  const tools: T.Group[] = []
  const people: ReturnType<typeof person>[] = []
  let elapsed = 0,
    previous = 0
  function resize(w: number, h: number) {
    const height = Math.max(11, (14.6 * h) / w)
    camera.left = (-height * w) / h / 2
    camera.right = -camera.left
    camera.top = height / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
  }
  function celebrate(at = gem.position) {
    spark.fire(at)
  }
  function draw(round: Round, dt: number, reduced: boolean) {
    const v = round.player
    const site = position(v.site ?? defaultPlot(v.homes))
    marker.visible = !!v.site
    marker.position.set(site.x, 0.04, site.z)
    elapsed += dt
    const t = reduced ? 0 : elapsed
    updateSites(round, t, site)
    drawBlast(round, reduced)
    const attack = v.jobs.find((j) => j.job === 'attack')
    const offset = attack
      ? Math.min(
          1,
          (attack.progress * (attack.duration ?? 14)) / 2,
          ((1 - attack.progress) * (attack.duration ?? 14)) / 2,
        ) * -10.5
      : 0
    camera.position.z =
      18 + (round.blast?.enemy ? -10.5 : offset) - (round.raid ? Math.max(0, 3.8 - round.raid * 0.55) : 0)
    const dark = night(round.time)
    sun.intensity = dark ? 0.26 : 2.1
    fill.color.setHex(dark ? 0x698cff : 0xfffaff)
    fill.groundColor.setHex(dark ? 0x432765 : 0xccaedf)
    scene.fog = new T.Fog(dark ? 0x17274e : 0xc2eceb, 30, 40)
    bridge.visible = v.bridge
    fire.visible = v.fire
    flame.scale.y = 0.94 + 0.15 * Math.sin(t * 12)
    gem.visible = halo.visible = v.crystal > 0 && v.destroyed === 0
    gem.rotation.y = t
    gem.position.y = 1.49 + 0.12 * Math.sin(t * 2)
    halo.position.copy(gem.position)
    fishes.forEach((f, i) => {
      f.position.z = ((i * 3.71 + t * 0.62) % 16) - 8
    })
    pines.forEach((p, i) => {
      p.visible =
        !v.felled.includes(i) &&
        !(attack && forest[i].z < -5 && Math.abs(forest[i].x) < 4) &&
        !(round.onFoot && Math.abs(forest[i].x) < 2 && forest[i].z < -2)
    })
    while (plots.length < v.homes) {
      const h = modern ? tower(scene) : house(scene)

      plots.push(h)
      const unit = modern ? robot(scene) : person(scene)
      people.push(unit)
      const pick = group(unit.root, 0.44, 0.28)
      pick.position.y = 0.6
      box(pick, 0x455375, 0, 0.22, 0, 0.07, 1.14, 0.07)
      for (const ore of ores) {
        const head = group(pick, 0, 0)
        box(head, ore.color, 0, 0.76, 0, 0.76, 0.14, 0.15)
        for (const s of [-1, 1])
          box(head, ore.color, s * 0.42, 0.68, 0, 0.21, 0.115, 0.14).rotation.z = -s * 0.69
      }
      tools.push(pick)
    }
    plots.forEach((h, i) => {
      if (v.plots[i]) h.root.position.copy(position(v.plots[i]))
      h.root.visible = i < v.homes && !v.removed.includes(i)
      const { root, spear, log } = people[i]
      h.window.visible = v.alive.includes(i)
      root.visible = h.window.visible && guardId(v) !== i
      if (!root.visible) return
      const task = v.jobs.find((j) => j.ids.includes(i))
      root.position.copy(position(v.plots[i])).add(new T.Vector3(0.2, 0, 1.22))
      const pick = tools[i]
      pick.visible = !v.defending && v.pick >= 0 && (task?.job === 'iron' || task?.job === 'stone')
      pick.children.forEach((part, j) => {
        part.visible = j === 0 || j === v.pick + 1
      })
      pick.rotation.x = 0.4 + Math.sin(t * 7) * 0.8
      log.visible = false
      spear.visible = task?.job === 'fish' || (task?.job === 'attack' && task.ids.indexOf(i) < v.spears)
      root.rotation.y = 0.28
      if (v.defending) {
        const ids = defenders(round)
        const rank = ids.indexOf(i)
        const swing = Math.sin(t * 9 + rank)
        const x = round.onFoot ? 1.12 - (rank % 5) * 0.62 : 2.27 - Math.floor(rank / 5) * 0.51
        const z = round.onFoot
          ? -1.95 + Math.floor(rank / 5) * 0.54
          : Math.max(-6, Math.min(-1.6, -11 + round.raid * 1.25)) + ((rank % 5) - 2) * 0.48 + 0.85
        root.position.lerp(new T.Vector3(x, 0, z), Math.min(1, round.march / 2))
        root.rotation.y = round.onFoot ? Math.PI : Math.PI / 2
        root.position.y = 0.09 * Math.abs(swing)
        spear.visible = rank < v.spears
        spear.rotation.z = 0
        spear.position.y = 0.6
        spear.rotation.x = -1.68 + 0.25 * swing
        root.translateZ(0.16 * swing)
        return
      }
      spear.position.y = 0
      spear.rotation.x = 0
      if (task) {
        const p = task.progress
        const target = destination(task, site, v.plots)
        if (task.job === 'crystal') target.copy(position(crystalSpot(v.destroyed + v.backups + 1)))
        if (task.job === 'attack') {
          const march = Math.min(1, (p * (task.duration ?? 14)) / 2, ((1 - p) * (task.duration ?? 14)) / 2)
          target.x += (round.rival.destroyed % 2) * 1.6 - (task.ids.indexOf(i) % 5) * 0.63
          target.z += 1.35 + Math.floor(task.ids.indexOf(i) / 5) * 0.62 + 0.1 * Math.sin(t * 9)
          root.position.lerp(target, march)
          root.rotation.y = task.returning ? 0 : Math.PI
          spear.rotation.x = -1.6 + 0.23 * Math.sin(t * 8)
          spear.position.y = 0.6
          return
        }
        const pile = new T.Vector3(-1.85, 0, 0.55)
        if (task.job === 'wood') {
          if (p > 0.5) root.position.copy(pile)
          log.visible = p > 0.5
        }
        if (task.job === 'build') {
          const cycle = (p * 5) % 1
          log.visible = cycle < 0.7
          root.position.copy(pile).lerp(target, Math.min(1, cycle * 1.6, (1 - cycle) * 3.33))
          root.position.x += task.ids.indexOf(i) * 0.45
          return
        }
        target.x += task.ids.indexOf(i) * 0.45
        if (task.job === 'cross') root.position.z *= 1 - Math.min(1, p * 8, (1 - p) * 8)
        root.position.lerp(target, Math.min(1, p * 3, (1 - p) * 3))
        root.rotation.y = p < 0.33 ? 2.5 : 0
        root.position.y += 0.13 * Math.abs(Math.sin(t * 9))
        spear.rotation.z = 0.55 * Math.sin(t * 7)
      }
    })
    const total = v.cut + v.homes + Number(v.bridge) + Number(v.fire) + v.apples + v.fish
    if (previous && total > previous) celebrate(people[0].root.position.clone().add(new T.Vector3(0, 0.8, 0)))
    previous = total
    if (reduced || round.time === 0) spark.cloud.visible = false
    spark.update(dt, 8)
    texture(scene)
  }
  return { scene, camera, resize, draw, celebrate, pick }
}
