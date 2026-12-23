import * as T from 'three'
import { surfaces } from '../../../graphics/surfaces.ts'
import {
  reach,
  weather,
  protectedPlot,
  hoeSize,
  watered,
  depth,
  halfWidth,
  spacing,
  growth,
  unlocked,
  varieties,
  type Round,
  type Plot,
} from './game.ts'
import { actor, box, group, leaf, meadow, wood } from './farm.ts'
import { rain } from './rain.ts'
import { oval, part } from './models.ts'
import { burst } from './burst.ts'

const soilBlock = new T.BoxGeometry(spacing - 0.04, 0.035, spacing - 0.04)
function tile(scene: T.Scene, p: Plot) {
  const root = group(scene, p.x, 0, p.z)
  const soil = part(root, soilBlock, 0x753924, 0, 0.126, 0)
  soil.name = 'Zaorany kwadrat'
  const plant = group(root, 0, 0.18, 0)
  const green = group(plant)
  const orange = group(plant)
  const wilted = group(plant)
  const crops = new Map<number, T.Group>()
  function bunchFor(kind: number) {
    const v = varieties[kind]
    const bunch = group(root, 0, 0.32, 0.32)
    for (const i of [-1, 0, 1]) {
      const y = i === 0 ? 0.19 : 0
      oval(
        bunch,
        v.color,
        i * 0.33,
        y,
        0,
        v.color === 0xff672e ? 0.205 : 0.246,
        v.color === 0xff672e ? 0.33 : 0.235,
        0.21,
        true,
      ).rotation.z = i * 0.32
      oval(bunch, wood, i * 0.33 + 0.08, y + 0.085, 0.18, 0.034, 0.03, 0.025)
    }
    if (v.color === 0x35edff)
      for (const x of [-0.33, 0, 0.33])
        oval(bunch, 0xffffff, x - 0.075, x === 0 ? 0.29 : 0.1, 0.17, 0.045, 0.065, 0.03, true)
    crops.set(kind, bunch)
  }
  for (let i = -1; i <= 1; i++) {
    for (const s of [-1, 1]) {
      for (const foliage of [green, orange, wilted]) {
        const color =
          foliage === wilted ? 0xb67a28 : foliage === orange ? (i ? 0xff6816 : 0xffa126) : i ? leaf : 0x9bd626
        oval(foliage, color, s * 0.24, 0.34, i * 0.26, 0.18, 0.43, 0.148, true).rotation.z = -s * 0.78
      }
    }
  }
  function update(g: Round, t: number) {
    root.visible = unlocked(g, p)

    soil.visible = p.tilled
    plant.visible = p.kind >= 0 && p.age < growth
    wilted.visible = weather(g.seconds) === 'dry' && !protectedPlot(g, p)
    orange.visible = !wilted.visible && p.kind === 1
    green.visible = !orange.visible && !wilted.visible
    plant.scale.setScalar(0.32 + (0.68 * p.age) / growth)
    if (wilted.visible) plant.scale.y *= 0.4
    plant.rotation.z = 0.06 * Math.sin(t * 3 + p.x)
    if (p.age >= growth && p.kind >= 0 && !crops.has(p.kind)) bunchFor(p.kind)
    crops.forEach((b, i) => {
      b.visible = p.kind === i && p.age >= growth
      b.position.y = 0.36 + 0.04 * Math.sin(t * 5)
    })
  }
  return { update, root, p }
}
export function createView(g: Round) {
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-6, 6, 6, -6, 0.1, 130)
  camera.position.set(0, 15.9, 73.5)
  camera.lookAt(0, 0.92, 0)
  camera.updateMatrixWorld()
  const sun = new T.DirectionalLight(0xffedcd, 2.2)
  sun.position.set(-6, 12, 5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.026
  scene.add(sun.target, sun, new T.HemisphereLight(0xfffaff, 0xffdbcb, 1.75))
  const stretch = meadow(scene)
  const rainfall = rain(scene)
  const sky = new T.Color()
  scene.background = sky
  const field = part(scene, new T.BoxGeometry(), 0xc17a45, 0, 0.048, 0)
  field.material = field.material.clone()
  const borders = [-1, 1].map((s) => part(scene, new T.BoxGeometry(), wood, 0, 0.106, s * depth * 2.5))
  field.name = 'Pole'

  const farmer = actor(scene, 0x1669bd, true)
  const machine = group(scene)
  box(machine, 0x087392, 0, 0.15, 0, 0.56, 0.27, 0.54)
  oval(machine, 0x32daff, 0, 0.4, 0, 0.25, 0.29, 0.25)
  const nozzle = group(machine, 0, 0.7, 0)
  box(nozzle, 0xffdb21, 0, 0, 0, 0.73, 0.11, 0.14)
  for (const s of [-1, 1]) box(nozzle, 0x087392, s * 0.31, 0.06, 0, 0.14, 0.18, 0.17)
  const blades = [0x9fd2df, 0xffdb21, 0xbb1551, 0x16e286, 0x35edff].map((c) =>
    box(farmer.tool, c, 0, 0.56, 0.04, 0.32, 0.2, 0.16),
  )
  const pets = [0xff9852, 0xa07aff, 0x12cc99, 0xfe4768, 0x21bbfa].map((color, i) => {
    const pet = actor(scene, color)
    if (i === 2) oval(pet.body, leaf, 0.1, 1.52, 0, 0.14, 0.29, 0.08).rotation.z = -0.9
    if (i === 3)
      for (const s of [-1, 1])
        oval(pet.body, 0xffdb21, s * 0.44, 0.65, -0.1, 0.19, 0.4, 0.11).rotation.z = -s * 0.6
    if (i === 4)
      for (const s of [-1, 0, 1]) box(pet.body, 0xffdb21, s * 0.17, 1.4, 0, 0.15, s ? 0.23 : 0.36, 0.22)
    return pet
  })
  const workers = g.workers.map((w) => actor(scene, w.color, true, true))
  const tiles = new Map<Plot, ReturnType<typeof tile>>()
  const sparks = burst()
  scene.add(sparks.cloud)
  const drops = g.plots.map(() => oval(scene, 0x32daff, 0, 0, 0, 0.115, 0.115, 0.115))
  const texture = surfaces(T, {
    base: 'enamel',
    palette: {
      oak: [wood, 0xd1763e, 0xe98e49],
      grass: [leaf, 0xff6816, 0xffa126, 0x9bd626, 0x62b93e, 0x94cb55, 0xa0d739],
      rock: [0x96472e, 0xc17a45, 0x753924, 0xedc171],
      cloth: [0xf34a3b, 0x129aa3, 0xffefbb, 0x1669bd],
      glass: [0x35edff, 0x89bfff, 0x16e286],
      steel: [0x9fd2df, 0xffdb21],
    },
  })
  let time = 0,
    swing = 0
  function resize(w: number, h: number) {
    const half = Math.max(4.45, ((Math.min(halfWidth(g), 8) + 0.6) * h) / w)
    camera.top = half
    camera.bottom = -half
    camera.right = (half * w) / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
  }
  function celebrate(p: Plot) {
    sparks.fire(new T.Vector3(p.x, 0.65, p.z))
    swing = 0.35
  }
  function draw(dt: number, reduced: boolean, walking = false) {
    time += dt
    const t = reduced ? 0 : time
    const stride = walking ? Math.sin(14 * t) : 0
    const side = halfWidth(g) * 2
    const x = g.x - T.MathUtils.clamp(g.x, -Math.min(halfWidth(g), 8) + 1, Math.min(halfWidth(g), 8) - 1)
    const z = g.z - T.MathUtils.clamp(g.z, -4.5, 4.5)
    camera.position.set(x, 15.9, z + 73.5)
    camera.updateMatrixWorld()
    sun.position.set(x - 6, 12, z + 5)
    sun.target.position.set(x, 0, z)
    stretch(halfWidth(g) - spacing * 2.5, x, z)
    field.scale.set(side, 0.14, side)
    for (const edge of borders) {
      edge.position.z = (Math.sign(edge.position.z) * side) / 2
      edge.scale.set(side, 0.05, 0.058)
    }
    const skyMode = weather(g.seconds)
    const wet = skyMode === 'rain',
      dry = skyMode === 'dry'
    sky.setHex(wet ? 0x728da7 : dry ? 0xffd791 : 0x82dafa)
    sun.intensity = wet ? 1.05 : dry ? 2.85 : 2.2
    sun.color.setHex(dry ? 0xffc073 : wet ? 0xc2deff : 0xffedcd)
    field.material.color.setHex(wet ? 0x925332 : dry ? 0xe5a870 : 0xc17a45)
    rainfall(camera, t, wet && !reduced)
    const target = g.plots[g.sprinkler]
    machine.visible = !!target
    if (target) machine.position.set(target.x + 0.72, 0.13, target.z)
    nozzle.rotation.y = t * 4
    machine.scale.y = 0.7 + 0.1 * Math.min(7, reach(g))
    blades.forEach((b, i) => {
      b.visible = i === (hoeSize(g) < 9 ? 0 : [0, 9, 12, 16, 25].indexOf(hoeSize(g)))
    })
    farmer.tool.scale.x = 1 + Math.sqrt(hoeSize(g)) * 0.65 - 0.65
    const ground = Math.abs(g.x) < halfWidth(g) && Math.abs(g.z) < halfWidth(g) ? 0.12 : 0
    farmer.body.position.set(g.x, ground + 0.01 + 0.1 * Math.abs(stride), g.z)
    farmer.body.rotation.y = g.angle
    farmer.feet.forEach((foot, i) => (foot.position.z = 0.06 + (i ? 1 : -1) * stride * 0.16))
    swing = Math.max(0, swing - dt)
    farmer.tool.rotation.x = reduced ? 0 : Math.sin(swing * 9) * 1.6
    workers.forEach(({ body, feet, tool }, i) => {
      const w = g.workers[i]
      body.visible = g.owned[w.id]
      if (!body.visible) return
      const stride = w.walking ? Math.sin(t * 12) : 0
      body.scale.setScalar(0.78)
      body.position.set(w.x, 0.13 + 0.06 * Math.abs(stride), w.z)
      body.rotation.y = w.angle
      body.rotation.x = reduced ? 0 : Math.sin(w.cooldown * Math.PI) * 0.52
      feet.forEach((foot, j) => (foot.position.z = 0.06 + 0.16 * stride * (j ? 1 : -1)))
      tool.visible = w.walking
    })
    pets.forEach(({ body, feet }, i) => {
      const pet = g.pets[i]
      body.visible = g.owned[pet.id]
      body.scale.setScalar(0.68)
      body.position.set(pet.x, 0.14 + 0.09 * Math.abs(Math.sin(t * 8)), pet.z)
      body.rotation.y = pet.angle
      feet.forEach((foot, j) => (foot.position.z = 0.06 + 0.16 * Math.sin(t * 10 + j * Math.PI)))
    })
    for (const p of g.plots) {
      if ((p.tilled || p.kind >= 0) && !tiles.has(p)) tiles.set(p, tile(scene, p))
      tiles.get(p)?.update(g, t)
    }
    drops.forEach((d, i) => {
      const plot = g.plots[i]
      const f = (g.pulse - 1.28 - (i % 4) * 0.03) / 0.63
      d.visible = !!target && watered(g, target, plot) && f >= 0 && f <= 1
      if (d.visible)
        d.position.set(
          machine.position.x + (plot.x - machine.position.x) * f,
          0.88 - 0.62 * f + 4 * f * (1 - f),
          target.z + (plot.z - target.z) * f,
        )
    })
    if (reduced) sparks.cloud.visible = false
    sparks.update(dt, 8)
    texture(scene)
  }
  function pick(ray: T.Raycaster) {
    const targets = new Map<T.Object3D, Plot>()
    for (const tile of tiles.values())
      tile.root.traverseVisible((obj) => {
        if (obj instanceof T.Mesh) targets.set(obj, tile.p)
      })
    const hit = ray.intersectObjects([...targets.keys()], false)[0]
    return hit && targets.get(hit.object)
  }
  return { scene, camera, resize, draw, celebrate, pick }
}
