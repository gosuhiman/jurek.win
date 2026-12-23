export const varieties = [
  { name: 'Zwykły', cost: 2, value: 1, color: 0xd89652 },
  { name: 'Słodki', cost: 50, value: 25, color: 0xff672e },
  { name: 'Złoty', cost: 200, value: 100, color: 0xffdb21 },
  { name: 'Różowy', cost: 300, value: 150, color: 0xff7cb0 },
  { name: 'Fioletowy', cost: 400, value: 200, color: 0x9a55ef },
  { name: 'Ognisty', cost: 700, value: 350, color: 0xfa3726 },
  { name: 'Lodowy', cost: 1000, value: 500, color: 0x89bfff },
  { name: 'Szmaragdowy', cost: 1500, value: 750, color: 0x16e286 },
  { name: 'Diamentowy', cost: 2000, value: 1000, color: 0x35edff },
  { name: 'Kosmiczny', cost: 4000, value: 2000, color: 0x5236be },
  { name: 'Rubinowy', cost: 6000, value: 3000, color: 0xbb1551 },
  { name: 'Perłowy', cost: 10000, value: 5000, color: 0xfff6e2 },
  { name: 'Księżycowy', cost: 16000, value: 8000, color: 0xbac7ff },
]
const equipment = [
  { name: 'Motyka • 3 pola', cost: 20 },
  { name: 'Większa działka • 7 × 7', cost: 200 },
  { name: 'Puszek • zbiera zwykłe', cost: 200 },
  { name: 'Śliwka • zbiera lepsze', cost: 300 },
  { name: 'Mała maszyna • 1 miejsce', cost: 20 },
  { name: 'Średnia maszyna • 3 × 3', cost: 80 },
  { name: 'Duża maszyna • 5 × 5', cost: 240 },
  { name: 'Szeroka motyka • 5 miejsc', cost: 70 },
  { name: 'Złota motyka • 9 miejsc', cost: 180 },
  { name: 'Wielka działka • 9 × 9', cost: 600 },
  { name: 'Ogromna działka • 11 × 11', cost: 1600 },
  { name: 'Miętek • zbiera wszystkie', cost: 500 },
  { name: 'Iskierka • szybka', cost: 900 },
  { name: 'Błysk • najszybszy', cost: 1700 },
  { name: 'Rubinowa motyka • 12 miejsc', cost: 360 },
  { name: 'Szmaragdowa motyka • 16 miejsc', cost: 700 },
  { name: 'Diamentowa motyka • 25 miejsc', cost: 1500 },
  { name: 'Deszczyk • 7 × 5', cost: 600 },
  { name: 'Ulewa • 11 × 5', cost: 1200 },
  { name: 'Monsun • cała działka', cost: 3000 },
  { name: 'Łąka • 13 × 13', cost: 3200 },
  { name: 'Dolina • 15 × 15', cost: 6400 },
  { name: 'Ranczo • 17 × 17', cost: 12800 },
]
export const eggs = [2, 3, 11, 12, 13]
export const planters = [
  { name: 'Bruno', kinds: [0], color: 0x469949 },
  { name: 'Tosia', kinds: [1, 2], color: 0xff782e },
  { name: 'Figa', kinds: [3, 4, 5, 6], color: 0xda4aaa },
  { name: 'Leon', kinds: [7, 8, 9], color: 0x008fb8 },
  { name: 'Luna', kinds: [10, 11, 12], color: 0x8765de },
].map((p, i) => ({ ...p, id: equipment.length + i, cost: equipment[eggs[i]].cost * 2 }))
export const upgrades = [...equipment, ...planters]
const plantingIds = planters.map((p) => p.id)
export const machines = [4, 5, 6, 17, 18, 19]
const land = [1, 9, 10, 20, 21, 22]
const hoes = [0, 7, 8, 14, 15, 16]
export const categories = [
  { name: 'Jaja', icon: '🥚', items: eggs },
  { name: 'Pomocnicy do sadzenia', icon: '🌱', items: plantingIds },
  { name: 'Motyki', icon: '⚒', items: hoes },
  { name: 'Maszyny do podlewania', icon: '💧', items: machines },
  { name: 'Działki', icon: '🌳', items: land },
  { name: 'Ziemniaki', icon: '🥔', items: varieties.map((_, i) => i) },
]
export function hoeSize(g: Round) {
  return [1, 3, 5, 9, 12, 16, 25][hoes.filter((i) => g.owned[i]).length]
}
export const spacing = 2.12
export const depth = spacing
export const halfWidth = (g: Round) => (2.5 + land.filter((i) => g.owned[i]).length) * spacing
export const growth = 6
function createPlots() {
  const plots: { x: number; z: number; tilled: boolean; kind: number; age: number }[] = []
  const radius = 2 + land.length
  for (let z = -radius; z <= radius; z++) {
    for (let x = -radius; x <= radius; x++) {
      plots.push({ x: x * spacing, z: z * spacing, tilled: false, kind: -1, age: 0 })
    }
  }
  return plots
}
export function newRound() {
  return {
    seconds: 0,
    money: 1,
    firstPotato: true,
    seeds: varieties.map(() => 0),
    bag: varieties.map(() => 0),
    selected: 0,
    owned: upgrades.map(() => false),
    pets: eggs.map((id, i) => ({ id, x: [-3, 3, -2, 0, 2][i], z: 3, angle: 0, waypoint: 0, walking: false })),
    workers: planters.map((p, i) => ({
      ...p,
      x: (i - 2) * 1.7,
      z: -3.8,
      angle: 0,
      walking: false,
      enabled: true,
      cooldown: 0,
    })),
    sprinkler: -1,
    pulse: 0,
    x: -3.2,
    z: 1.2,
    angle: 1.15,
    plots: createPlots(),
  }
}
export type Round = ReturnType<typeof newRound>
export type Plot = Round['plots'][number]
export function unlocked(g: Round, p: Plot) {
  return Math.max(Math.abs(p.x), Math.abs(p.z)) < halfWidth(g)
}
export function price(g: Round, i: number, tool = false) {
  if (!tool && i === 0 && g.firstPotato) return 1
  return (tool ? upgrades : varieties)[i]?.cost ?? Infinity
}
export function buy(g: Round, i: number, tool = false) {
  const cost = price(g, i, tool)
  if (g.money < cost || (tool && g.owned[i])) return false
  g.money -= cost
  if (!tool && i === 0) g.firstPotato = false
  if (tool) {
    g.owned[i] = true
    const line = categories.find((c) => c.items.includes(i))
    if (line && !eggs.includes(i) && !plantingIds.includes(i))
      for (const id of line.items.slice(0, line.items.indexOf(i))) g.owned[id] = true
  } else {
    g.selected = i
    g.seeds[i]++
  }
  return true
}
export function value(g: Round) {
  return g.bag.reduce((sum, n, i) => sum + n * varieties[i].value, 0)
}
export function count(g: Round, i: number) {
  return g.seeds[i] + g.bag[i]
}
function selectAvailable(g: Round) {
  if (!count(g, g.selected))
    g.selected = Math.max(
      0,
      varieties.findIndex((_, i) => count(g, i) > 0),
    )
}
export function sell(g: Round) {
  const amount = value(g)
  g.money += amount
  g.bag.fill(0)
  selectAvailable(g)
  return amount
}
function harvest(g: Round, p: Plot) {
  g.bag[p.kind] += 3
  selectAvailable(g)
  p.kind = -1
  p.tilled = true
  p.age = 0
}
export function work(g: Round, p: Plot) {
  if (!unlocked(g, p)) return 'Większą działkę kupisz w sklepie'
  if (p.kind >= 0) {
    if (p.age < growth)
      return weather(g.seconds) === 'dry' && !protectedPlot(g, p)
        ? 'Susza! Ustaw tu maszynę do podlewania'
        : 'Ziemniaki rosną same'
    harvest(g, p)
    return 'Zebrano 3! Posadź je lub sprzedaj'
  }
  if (!p.tilled) {
    const row = g.plots.filter((q) => (hoeSize(g) >= 9 || q.z === p.z) && unlocked(g, q) && !q.tilled)
    row.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))
    for (const q of row.slice(0, hoeSize(g))) q.tilled = true
    return 'Zaorane! Kliknij znowu, żeby zasadzić'
  }
  if (!plant(g, p, g.selected)) return 'Kup ziemniaka na targu'
  return 'Rośnie! Poczekaj na ziemniaki'
}
function plant(g: Round, p: Plot, kind: number) {
  if (!p.tilled || p.kind >= 0 || !unlocked(g, p) || !count(g, kind)) return false
  p.age = 0
  p.kind = kind
  if (g.seeds[p.kind]) g.seeds[p.kind]--
  else g.bag[p.kind]--
  selectAvailable(g)
  return true
}
export function place(g: Round, p: Plot) {
  const i = g.plots.indexOf(p)
  if (!reach(g) || i < 0 || !unlocked(g, p)) return false
  g.sprinkler = i
  return true
}
export function weather(seconds: number) {
  const cycle = seconds % 40
  if (cycle >= 14 && cycle < 29) return 'dry'
  return cycle >= 30 ? 'rain' : 'clear'
}
export function protectedPlot(g: Round, p: Plot) {
  const source = g.plots[g.sprinkler]
  return !!source && watered(g, source, p)
}
function tend(g: Round, worker: Round['workers'][number], dt: number) {
  worker.walking = false
  worker.cooldown = Math.max(0, worker.cooldown - dt)
  if (!g.owned[worker.id] || !worker.enabled || worker.cooldown > 0) return
  const kind = worker.kinds.find((i) => count(g, i) > 0)
  if (kind === undefined) return
  let target: Plot | undefined
  let distance = Infinity
  for (const p of g.plots) {
    if (!p.tilled || p.kind >= 0 || !unlocked(g, p)) continue
    const d = Math.hypot(p.x - worker.x, p.z - worker.z)
    if (d < distance) {
      target = p
      distance = d
    }
  }
  if (!target) return
  const dx = target.x - worker.x,
    dz = target.z - worker.z
  if (distance > 0.01) worker.angle = Math.atan2(dx, dz)
  if (distance > 0.7) {
    worker.walking = true
    const fraction = Math.min(dt * 3.6, distance - 0.65) / distance
    worker.x += dx * fraction
    worker.z += dz * fraction
    return
  }
  if (plant(g, target, kind)) {
    worker.cooldown = 1
    return target
  }
}
export function step(g: Round, dt: number, onPlant?: (p: Plot, name: string) => void) {
  const sky = weather(g.seconds)
  g.seconds = (g.seconds + dt) % 40
  const picked: Plot[] = []
  const target = g.plots[g.sprinkler]
  if (target) {
    g.pulse += dt
    if (g.pulse >= 2) {
      g.pulse %= 2
      if (sky !== 'dry') water(g, target)
    }
  }
  for (const p of g.plots) {
    if (p.kind < 0) continue
    const rate = sky === 'rain' ? 2 : sky === 'dry' && !protectedPlot(g, p) ? 0.5 : 1
    p.age = Math.min(growth, p.age + dt * rate)
  }
  g.pets.forEach((pet, i) => {
    if (!g.owned[pet.id]) return
    const distance = (p: Plot) => Math.hypot(p.x - pet.x, p.z - pet.z)
    const target = g.plots
      .filter((p) => p.kind >= 0 && p.age >= growth && (i >= 2 || (p.kind === 0 ? 0 : 1) === i))
      .sort((a, b) => distance(a) - distance(b))[0]
    const patrol = [109, 179, 111, 177, 142, 146, 144]
    const goal = target ?? g.plots[patrol[(pet.waypoint + 2 * i) % patrol.length]]
    const dx = goal.x - pet.x,
      dz = goal.z - pet.z
    const d = distance(goal)
    const f = d ? Math.min(1, (dt * (target ? [3.5, 3.5, 4.5, 6, 8][i] : 1.15 + i * 0.13)) / d) : 0
    pet.walking = d > 0.05
    if (pet.walking) pet.angle = Math.atan2(dx, dz)
    pet.x += dx * f
    pet.z += dz * f
    if (distance(goal) > 0.12) return
    if (target) {
      harvest(g, target)
      picked.push(target)
    } else pet.waypoint++
  })
  for (const worker of g.workers) {
    const planted = tend(g, worker, dt)
    if (planted) onPlant?.(planted, worker.name)
  }
  return picked
}
export function move(g: Round, dx: number, dz: number, dt: number) {
  const length = Math.hypot(dx, dz)
  if (!length) return
  const factor = Math.min(1, (dt * 5) / length)
  g.x += dx * factor
  g.z += dz * factor
  g.angle = Math.atan2(dx, dz)
}

export function reach(g: Round) {
  return [0, 1, 3, 5, 7, 11, 17][machines.filter((i) => g.owned[i]).length]
}
export function watered(g: Round, target: Plot, p: Plot) {
  if (g.owned[19]) return unlocked(g, p)
  const r = (reach(g) - 1) / 2
  return (
    unlocked(g, p) &&
    Math.abs(p.x - target.x) <= spacing * r + 0.001 &&
    Math.abs(p.z - target.z) <= depth * Math.min(r, 2) + 0.001
  )
}
export function water(g: Round, target: Plot) {
  for (const p of g.plots) if (p.kind >= 0 && watered(g, target, p)) p.age = Math.min(growth, p.age + 3)
}
