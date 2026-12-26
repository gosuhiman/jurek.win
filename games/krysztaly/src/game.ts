import { equipment, ores, speed, rollOre, bestOre } from './minerals.ts'
import { forest, boatCost } from './map.ts'
import { squadSize, hitCrystal, nearestTree, rivalPlan, crystalSpot } from './rules.ts'
export type Job =
  | 'pick'
  | 'crystal'
  | 'mine'
  | 'iron'
  | 'spear'
  | 'shovel'
  | 'boat'
  | 'attack'
  | 'wood'
  | 'food'
  | 'build'
  | 'bridge'
  | 'fish'
  | 'stone'
  | 'fire'
  | 'cross'
  | 'recycle'
type Order = { ore?: number; job: Job; count: number; trees: number }
export type Task = Order & {
  guard?: number
  returning?: boolean
  duration?: number
  ids: number[]
  progress: number
  target: number
}
export type Spot = { x: number; z: number }
export function defaultPlot(i: number): Spot {
  return { x: -3.4 - (i % 2) * 2.1, z: -1.2 + Math.floor(i / 2) * 2.3 }
}
function village() {
  return {
    ...equipment(),
    mine: false,
    shovels: 0,
    iron: 0,
    spears: 0,
    boat: false,
    crystal: 100,
    backups: 0,
    destroyed: 0,
    gems: 0,
    mining: 0,
    felled: [] as number[],
    plots: [defaultPlot(0)],
    site: null as Spot | null,
    bridge: false,
    fire: false,
    stones: 0,
    flint: 0,
    fish: 0,
    removed: [] as number[],
    alive: [0],
    homes: 1,
    wood: 0,
    apples: 9,
    cut: 0,
    jobs: [] as Task[],
    defending: false,
    hungry: false,
  }
}
export type Village = ReturnType<typeof village>
export const speeds = { Łatwy: 0.5, Średni: 1, Trudny: 2 }
export function newRound(level: keyof typeof speeds = 'Średni', modern = false) {
  return {
    level,
    modern,
    usedBomb: false,
    rivalBomb: false,
    blast: null as { age: number; enemy: boolean; ids: number[] } | null,
    time: 0,
    recalled: false,
    march: 0,
    fight: 0,
    raiders: 0,
    raid: 0,
    onFoot: false,
    sendSquad: true,
    nextRaid: 105,
    player: village(),
    rival: village(),
    pending: null as Order | null,
    message: 'Kliknij drzewo lub rzekę. Na domek potrzeba 5 drzew.',
  }
}
export type Round = ReturnType<typeof newRound>
export const day = (time: number) => 1 + Math.floor(time / 60)
export const night = (time: number) => time % 60 >= 40
export function guardId(v: Village) {
  const guard = v.jobs.find((t) => t.job === 'attack')?.guard
  return guard !== undefined && v.alive.includes(guard) ? guard : undefined
}
function idle(v: Village, id: number) {
  return id !== guardId(v) && !v.jobs.some((t) => t.ids.includes(id))
}
export const free = (v: Village) => (v.defending ? 0 : v.alive.filter((id) => idle(v, id)).length)
const words = [
  'zero',
  'jeden',
  'dwa',
  'trzy',
  'cztery',
  'piec',
  'szesc',
  'siedem',
  'osiem',
  'dziewiec',
  'dziesiec',
]
function number(word?: string) {
  if (word && ['dwoch', 'dwoje', 'dwojka', 'dwaj', 'dwom'].includes(word)) return 2
  return word ? Number(word) || words.indexOf(word) : 1
}
function parse(s: string): Order | null {
  const job =
    /kryszt/.test(s) && !/atak/.test(s)
      ? 'crystal'
      : /lopat/.test(s)
        ? 'shovel'
        : /dzid|wloczn/.test(s)
          ? 'spear'
          : /wydob|kop zel/.test(s)
            ? 'iron'
            : /kopal/.test(s)
              ? 'mine'
              : /lodk|lodz/.test(s)
                ? 'boat'
                : /atak|napad|wrog/.test(s)
                  ? 'attack'
                  : /rozbier|rozebr|rozbior|pust/.test(s)
                    ? 'recycle'
                    : /ognisk/.test(s)
                      ? 'fire'
                      : /kamie|krzem/.test(s)
                        ? 'stone'
                        : /ryb|low/.test(s)
                          ? 'fish'
                          : /brzeg|przej|przejdz/.test(s)
                            ? 'cross'
                            : /most/.test(s)
                              ? 'bridge'
                              : /bud|dom/.test(s)
                                ? 'build'
                                : /jabl|jedzen|owoc/.test(s)
                                  ? 'food'
                                  : /drzew|drew|rab|zetni/.test(s)
                                    ? 'wood'
                                    : null
  if (!job) return null
  const count = number(s.match(/(\w+)\s+(?:wiesni|robot|ludzi|osob)/)?.[1])
  const trees = number(s.match(/(\w+)\s+drzew/)?.[1])
  return {
    job,
    count: count > 0 && /\w+\s+(?:wiesni|robot|ludzi|osob)/.test(s) ? count : 0,
    trees: Math.max(1, trees),
  }
}
function nextTree(v: Village) {
  return forest.findIndex(
    (p, i) =>
      (p.x < 2.4 || v.bridge || v.boat) &&
      !v.felled.includes(i) &&
      !v.jobs.some((j) => j.job === 'wood' && j.target === i),
  )
}
export function seekWood(r: Round, id: number) {
  const v = r.player
  if (result(r) || v.defending || !v.alive.includes(id) || !idle(v, id)) {
    r.message = 'Wybierz wolnego wieśniaka.'
    return false
  }
  const plot = v.plots[id]
  const target = nearestTree(v, { x: plot.x + 0.2, z: plot.z + 1.22 })
  if (target < 0) {
    r.message = 'Nie ma dostępnych drzew. Sprawdź drugi brzeg.'
    return false
  }
  r.message = start(v, { job: 'wood', count: 1, trees: 1 }, target, id)
  return true
}
function start(v: Village, order: Order, selected?: number, worker?: number) {
  if (order.job === 'pick' || order.job === 'crystal') {
    const pick = order.job === 'pick'
    const ore = order.ore ?? (pick || !v.gems ? bestOre(v.ores) : -1)
    if (pick && v.jobs.some((j) => j.job === 'pick')) return 'Kilof już powstaje.'
    if (pick && ore <= v.pick) return 'Potrzebujesz lepszego minerału.'
    if (ore >= 0 && !v.ores[ore]) return 'Nie masz tego minerału.'
    if (!pick && v.stones < 6) return 'Zbierz 6 kamieni na podstawę kryształu.'
    if (ore >= 0) {
      v.ores[ore]--
      order.ore = ore
    } else if (v.gems > 0) v.gems--
    else return 'Zdobądź minerał w kopalni.'
    if (!pick) v.stones -= 6
  }
  const busy = v.jobs.some((t) => t.job === order.job)
  if (order.job === 'attack' && busy) return 'Wyprawa już trwa.'
  if (order.job === 'shovel' || order.job === 'mine') {
    if (order.job === 'mine' && (v.mine || busy)) return 'Kopalnia już jest lub trwa budowa.'
    if (order.job === 'mine' && v.stones < 3)
      return 'Na kopalnię potrzeba 3 kamieni. Wybierz „Zbierz kamienie”.'
    if (order.job === 'mine' && v.shovels) v.shovels--
    else if (v.wood >= 2) v.wood -= 2
    else return 'Na łopatę potrzeba drewna z dwóch drzew.'
    if (order.job === 'mine') v.stones -= 3
  }
  if (order.job === 'iron' && !v.mine) return 'Najpierw zbuduj kopalnię.'
  if (order.job === 'spear') {
    if (v.iron < 1) return 'Wydobądź żelazo w kopalni.'
    v.iron--
  }
  if (order.job === 'boat') {
    if (v.boat || busy) return 'Łódka jest już gotowa lub w budowie.'
    if (v.wood < boatCost) return 'Na łódkę potrzeba drewna z ' + boatCost + ' drzew.'
    v.wood -= boatCost
  }
  if (order.job === 'cross' && !v.bridge && !v.boat) return 'Zbuduj most z 3 drzew.'
  if (order.job === 'bridge') {
    if (busy || v.bridge) return 'Most już jest lub trwa budowa.'
    if (v.wood < 3) return 'Na most potrzeba drewna z 3 drzew.'
    v.wood -= 3
  }
  if (order.job === 'fire') {
    if (busy || v.fire) return 'Ognisko już jest lub trwa budowa.'
    if (!v.wood || !v.flint || v.stones < 3)
      return 'Potrzeba 1 drzewa, 3 kamieni i krzemienia. Wpisz „Zbierz kamienie”.'
    v.wood--
    v.stones -= 3
    v.flint--
  }
  if (order.job === 'build') {
    if (busy) return 'Najpierw dokończ poprzedni domek.'
    if (v.wood < 5) return 'Na domek potrzeba 5 drzew. Brakuje jeszcze ' + (5 - v.wood) + '.'
    v.wood -= 5
  }
  let target = 0
  if (order.job === 'wood') {
    target = selected ?? nextTree(v)
    if (
      !forest[target] ||
      v.felled.includes(target) ||
      v.jobs.some((j) => j.job === 'wood' && j.target === target)
    )
      return 'Wybierz inne drzewo.'
    if (forest[target].x > 4.9 && !v.bridge && !v.boat) return 'Na drugi brzeg potrzeba mostu lub łódki.'
  }
  if (order.job === 'recycle') {
    target =
      Array.from({ length: v.homes }, (_, i) => i).find(
        (i) =>
          !v.alive.includes(i) &&
          !v.removed.includes(i) &&
          !v.jobs.some((t) => t.job === 'recycle' && t.target === i),
      ) ?? -1
    if (target < 0) return 'Nie ma pustego domku do rozbiórki.'
  }
  const ready = v.alive.filter((id) => idle(v, id))
  const guard = order.job === 'attack' ? ready.shift() : undefined
  const ids = worker !== undefined ? [worker] : ready.slice(0, order.count)
  v.jobs.push({
    ...order,
    guard,
    ids,
    progress: 0,
    target,
    duration: order.job === 'attack' ? (v.spears >= ids.length ? 6 : 14) : undefined,
  })
  return {
    pick: 'Robimy nowy kilof!',
    crystal: 'Budujemy dodatkowy kryształ!',
    mine: 'Pracujemy łopatą przy kopalni.',
    iron: 'Wydobywamy żelazo.',
    spear: 'Wykuwamy dzidę.',
    shovel: 'Robimy łopatę.',
    boat: 'Budujemy drewnianą łódkę.',

    attack: 'Jeden strażnik zostaje w domu. Reszta rusza do ataku!',
    recycle: 'Rozbieramy pusty domek.',
    bridge: 'Budujemy most!',
    fish: 'Łowimy ryby dzidą!',
    stone: 'Szukamy kamieni i krzemienia.',
    fire: 'Rozpalamy ognisko.',
    cross: 'Idziemy po owoce na drugi brzeg!',
    wood: 'Idziemy po drewno!',
    food: 'Szukamy jabłek!',
    build: 'Budujemy domek!',
  }[order.job]
}
export function mark(r: Round, p: Spot) {
  const v = r.player
  if (v.jobs.some((j) => j.job === 'build')) return
  const taken = v.plots.some(
    (q, i) => !v.removed.includes(i) && Math.abs(q.x - p.x) < 1.9 && Math.abs(q.z - p.z) < 1.8,
  )
  const blocked = [
    ...Array.from({ length: v.backups + 1 }, (_, i) => crystalSpot(v.destroyed + i)),
    { x: 0, z: 0 },
    { x: -1.85, z: 0 },
    { x: -2, z: 2.4 },
    { x: 0, z: 4.35 },
    { x: 1.55, z: 3.3 },
    ...forest.filter((_, i) => !v.felled.includes(i)),
  ]
  if (
    taken ||
    p.x > 1.35 ||
    p.x < -10 ||
    p.z < -3 ||
    p.z > 10 ||
    blocked.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 1.65)
  ) {
    v.site = null
    r.message = 'Tu jest za ciasno. Wskaż wolną trawę.'
    return
  }
  v.site = p
  r.message = 'Miejsce wybrane. Zbuduj domek za 5 drzew.'
}
export function command(r: Round, input: string, selected?: number) {
  if (result(r)) return
  const s = input
    .toLowerCase()
    .replaceAll('ł', 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
  if (/\b(wracajcie|wracaj|odwrot|zawroccie|wroc|wroccie|wycofajcie)\b/.test(s)) {
    r.pending = null
    const attack = r.player.jobs.find((j) => j.job === 'attack')
    if (attack) {
      const duration = attack.duration ?? 14
      const elapsed = attack.progress * duration
      const remaining = Math.min(2, elapsed, duration - elapsed)
      attack.progress = 1 - remaining / duration
      attack.returning = true
      r.rival.defending = false
      r.message = 'Wracamy do osady!'
    } else if (r.player.defending) {
      r.player.defending = false
      r.recalled = true
      r.march = 0
      r.message = 'Obrońcy wrócili. Kryształ jest bez ochrony!'
    } else r.message = 'Nikt nie jest na wyprawie wojennej.'
    return
  }
  if (/bomb/.test(s)) {
    if (r.modern) launch(r, true)
    else r.message = 'Bomba jest dostępna w trybie nowoczesnym.'
    return
  }
  const mineral = ores.findIndex((o) => s.includes(o.name.toLowerCase()))
  const order: Order | null =
    /kilof/.test(s) || (/kryszt/.test(s) && mineral >= 0)
      ? {
          job: /kilof/.test(s) ? 'pick' : 'crystal',
          count: 0,
          trees: 1,
          ore: mineral >= 0 ? mineral : undefined,
        }
      : /beton/.test(s)
        ? {
            job: 'wood' as const,
            count: 0,
            trees: Math.max(1, number(s.match(/(\w+)\s+(?:porcj\w*\s+)?beton/)?.[1])),
          }
        : s === 'tak'
          ? r.pending
          : parse(s)
  if (order?.job === 'attack' && r.raid > 0) {
    r.recalled = false
    r.player.defending = true
    r.pending = null
    return
  }
  r.pending = null
  const attacking = order?.job === 'attack'
  if (attacking && free(r.player) < 2) {
    r.message =
      r.player.alive.length === 1
        ? 'Zbuduj drugi domek. Jeden strażnik musi zostać w domu.'
        : 'Do ataku potrzeba dwóch wolnych mieszkańców. Jeden zostanie na straży.'
    return
  }
  const available = free(r.player) - (attacking ? 1 : 0)
  if (order && !order.count) order.count = available
  if (!r.player.alive.length) r.message = 'Osada jest pusta. Zacznij od nowa.'
  else if (!order)
    r.message = s === 'nie' ? 'Rozkaz odwołany.' : 'Spróbuj „Zetnij pięć drzew” lub „Zbierz jabłka”.'
  else if (!available) r.message = 'Wszyscy pracują. Poczekaj chwilkę.'
  else if (order.count > available) {
    r.pending = { ...order, count: available }
    r.message =
      (attacking ? 'Jeden zostaje w domu. Do ataku może ruszyć ' : 'Wolnych wieśniaków jest ') +
      available +
      '. Wysłać tylu?'
  } else r.message = start(r.player, order, selected)
}
function work(v: Village, dt: number, dark: boolean, enemy?: Village) {
  let message = ''
  for (const task of v.jobs.slice()) {
    const duration =
      task.job === 'mine'
        ? 9
        : task.job === 'attack'
          ? (task.duration ?? 14)
          : task.job === 'boat'
            ? 6
            : ['food', 'fish', 'cross'].includes(task.job)
              ? dark
                ? 12
                : 6
              : task.job === 'build'
                ? 15
                : 3
    if (task.returning) {
      task.progress += dt / duration
      if (task.progress >= 1 - 1e-9) {
        v.jobs.splice(v.jobs.indexOf(task), 1)
        message = 'Wojownicy wrócili do osady!'
      }
      continue
    }
    if (task.job === 'attack' && enemy) {
      const before = task.progress * duration
      task.progress += dt / duration
      for (const strike of [4, 12]) {
        if (before + 1e-8 >= strike || task.progress * duration + 1e-8 < strike || strike > duration) continue
        const hits = strike === 4 ? Math.min(v.spears, task.count) : Math.max(0, task.count - v.spears)
        const counters =
          strike === 4
            ? Math.min(enemy.spears, enemy.alive.length)
            : Math.max(0, enemy.alive.length - enemy.spears)
        for (let i = 0; i < hits; i++) loseWorker(enemy)
        for (let i = 0; i < counters && task.count; i++) loseWorker(v, task.ids.at(-1))
      }
      if (!task.count) {
        message = 'Obrońcy odparli atak. Przygotuj więcej dzid.'
        continue
      }
    } else {
      const rate = task.job === 'iron' || task.job === 'stone' ? speed(v.pick) : 1
      task.progress += (dt * (v.hungry ? 0.7 : 1) * task.count * rate) / duration
    }
    if (task.progress < 1 - 1e-9) continue
    if (task.job === 'wood') {
      const amount = 1
      v.felled.push(task.target)
      v.wood += amount
      v.cut += amount
      task.trees -= amount
      message = 'Drewno w stosie • ' + v.wood + ' 🪵. Domek kosztuje 5.'
      if (task.trees > 0) {
        task.progress = 0
        task.target = enemy ? nextTree(v) : nearestTree(v, { x: -1, z: -11 })
        if (task.target >= 0) continue
      }
    } else if (task.job === 'mine') {
      v.mine = true
      message = 'Kopalnia gotowa! Naciśnij P, żeby wydobyć żelazo.'
    } else if (task.job === 'shovel') {
      v.shovels++
      message = 'Łopata gotowa.'
    } else if (task.job === 'pick') {
      v.pick = task.ore ?? -1
      message = 'Kilof gotowy! Wydobycie ×' + speed(v.pick)
    } else if (task.job === 'crystal') {
      const hp = ores[task.ore ?? -1]?.hp ?? 100
      while (v.reserveHp.length < v.backups) v.reserveHp.push(100)
      v.reserveHp.push(hp)
      v.backups++
      message = 'Nowy kryształ ma ' + hp + ' punktów życia!'
    } else if (task.job === 'iron') {
      v.iron += task.count
      v.mining++
      const ore = rollOre(Math.random())
      v.ores[ore]++
      if (v.mining % 3 === 0) v.gems++
      message =
        'Żelazo +' +
        task.count +
        ' • ' +
        ores[ore].name +
        (v.mining % 3 === 0 ? ' • Dodatkowy kryształ!' : '') +
        ' • Na podstawę potrzeba 6 kamieni.'
    } else if (task.job === 'spear') {
      v.spears++
      message = 'Dzida gotowa! Naciśnij J, żeby zaatakować.'
    } else if (task.job === 'boat') {
      v.boat = true
      message = 'Łódka gotowa! Możesz popłynąć na drugi brzeg.'
    } else if (task.job === 'attack' && enemy) {
      const armed = Math.min(v.spears, task.count)

      const damage = Math.max(5, task.count * 20 + armed * 25 - enemy.alive.length * 2)
      hitCrystal(enemy, damage)
      message = enemy.crystal
        ? 'Atak zakończony! Kryształ rywala −' + damage
        : 'Zwycięstwo! Kryształ rywala pękł!'
    } else if (task.job === 'recycle') {
      v.removed.push(task.target)
      v.wood += 5
      message = 'Odzyskano drewno z 5 drzew!'
    } else if (task.job === 'bridge') {
      v.bridge = true
      message = 'Most gotowy! Wpisz „Przejdź na drugi brzeg”.'
    } else if (task.job === 'stone') {
      v.stones += 3 * task.count
      v.flint++
      message = 'Kamienie +' + 3 * task.count + ' i krzemień +1.'
    } else if (task.job === 'fire') {
      v.fire = true
      message = 'Ognisko płonie! Pieczone ryby sycą podwójnie.'
    } else if (task.job === 'fish') {
      v.fish += task.count * 3
      v.hungry = false
      message = 'Złowione ryby +' + task.count * 3
    } else if (task.job === 'cross') {
      v.apples += 18 * task.count
      v.hungry = false
      message = 'Jabłka z drugiego brzegu +' + task.count * 18
    } else if (task.job === 'food') {
      v.apples += task.count * 9
      v.hungry = false
      message = 'Zebrane jabłka +' + task.count * 9
    } else {
      v.plots.push(v.site ?? defaultPlot(v.homes))
      v.site = null
      v.alive.push(v.homes++)
      message = 'Domek gotowy! Dołącza nowy wieśniak.'
    }
    v.jobs.splice(v.jobs.indexOf(task), 1)
  }
  return message
}
function loseWorker(side: Village, id = side.alive.at(-1)) {
  if (id === undefined) return
  side.alive = side.alive.filter((n) => n !== id)
  for (const task of side.jobs) {
    task.ids = task.ids.filter((n) => n !== id)
    task.count = task.ids.length
  }
  side.jobs = side.jobs.filter((t) => t.count)
}
export function result(r: Round) {
  if (!r.player.crystal) return 'Przegrana! Twój kryształ został zniszczony.'
  if (!r.player.alive.length) return 'Przegrana! W osadzie nie ma już wieśniaków.'
  if (!r.rival.crystal) return 'Zwycięstwo! Kryształ rywala pękł!'
  return ''
}
export function defenders(r: Round) {
  return r.player.defending ? r.player.alive : []
}
function resolveRaid(r: Round) {
  const hits = r.raiders
  if (r.onFoot) {
    hitCrystal(r.player, hits * 10)
    r.message = hits
      ? 'Do kryształu dotarło ' + hits + ' wrogów. Strata ' + hits * 10 + ' punktów życia.'
      : 'Atak odparty! Kryształ jest bezpieczny.'
  } else if (!hits) {
    r.player.boat = true
    r.message = 'Obrona udana! Zdobywasz łódkę.'
  } else {
    hitCrystal(r.player, 35)
    r.message = 'Napastnik uszkodził kryształ!'
  }
  r.player.defending = false
  r.raid = 0
  r.raiders = 0
  r.sendSquad = !r.onFoot
  r.onFoot = false
  r.nextRaid = r.time + 105
}
function advanceRaid(r: Round, dt: number) {
  const v = r.player
  if (!r.raid) {
    r.recalled = false
    r.onFoot = r.sendSquad && r.rival.alive.length >= 4
    r.raiders = r.onFoot ? squadSize(r.rival.alive.length, Math.random()) : 1
    r.fight = 0
    r.march = 0
    r.pending = null
    if (v.jobs.some((j) => j.job === 'attack')) {
      v.jobs = v.jobs.filter((j) => j.job !== 'attack')
      v.defending = true
    }
  }
  r.raiders = Math.min(r.raiders, Math.max(0, r.rival.alive.length - 1))
  if (!r.raiders) {
    r.raid = 0
    r.onFoot = false
    r.player.defending = false
    r.nextRaid = r.time + 105
    r.message = 'Rywale wycofali się do osady.'
    return
  }
  r.raid += dt
  if (!r.recalled && !v.defending && r.raid >= 8 && !r.onFoot && free(v) && v.spears) v.defending = true
  if (v.defending) {
    r.march += dt
    const elapsed = Math.max(0, Math.min(dt, r.raid - 8, r.march - 2))
    const previous = r.fight
    r.fight += elapsed
    const armed = Math.min(v.spears, v.alive.length)
    const strikes = (seconds: number) =>
      Math.floor((r.fight + 1e-8) / seconds) - Math.floor((previous + 1e-8) / seconds)
    const count = Math.min(r.raiders, armed * strikes(2) + (v.alive.length - armed) * strikes(10))
    for (let i = 0; i < count; i++) loseWorker(r.rival)
    r.raiders -= count
  }
  if (!r.raiders || (!v.defending && r.raid >= 14) || r.fight >= 10 - 1e-8) resolveRaid(r)
}
function launch(r: Round, enemy: boolean) {
  if (r.blast || (enemy ? r.usedBomb : r.rivalBomb)) return
  const side = enemy ? r.rival : r.player
  const ids = Array.from({ length: side.homes }, (_, i) => i)
    .filter((i) => !side.removed.includes(i))
    .slice(-3)
  if (ids.length < 3) {
    r.message = 'Poczekaj, aż rywal zbuduje 3 domy.'
    return
  }
  r.blast = { age: 0, enemy, ids }
  if (enemy) r.usedBomb = true
  else r.rivalBomb = true
}
function blastStep(r: Round, dt: number) {
  if (!r.modern) return
  if (
    !r.blast &&
    !r.rivalBomb &&
    r.time >= 155 &&
    r.player.homes - r.player.removed.length >= 5 &&
    r.rival.alive.length &&
    !r.raid
  )
    launch(r, false)
  const blast = r.blast
  if (!blast) return
  const before = blast.age
  blast.age += dt
  if (before < 2 && blast.age >= 2) {
    const side = blast.enemy ? r.rival : r.player
    for (const id of blast.ids) {
      if (!side.removed.includes(id)) side.removed.push(id)
      if (side.alive.includes(id)) loseWorker(side, id)
    }
    side.jobs = side.jobs.filter((t) => t.job !== 'recycle' || !blast.ids.includes(t.target))
    r.message = blast.enemy ? 'Zniszczono trzy domy rywala!' : 'Rywal zniszczył trzy domy!'
  }
  if (blast.age >= 4) r.blast = null
}
export function step(r: Round, dt: number) {
  if (result(r)) return
  blastStep(r, dt)
  const defending = r.player.defending
  if (
    r.raid > 0 ||
    (r.time >= r.nextRaid && r.rival.alive.length > 1 && !r.player.jobs.some((t) => t.job === 'attack'))
  ) {
    advanceRaid(r, dt)
    if (result(r)) return
  }
  const v = r.rival
  v.defending = r.player.jobs.some((t) => t.job === 'attack' && !t.returning)
  if (!v.defending && !r.raid && !v.jobs.length && r.time >= 4 && v.alive.length) {
    const job = rivalPlan(v)
    const target = job === 'wood' ? nearestTree(v, { x: -1, z: -11 }) : undefined
    start(
      v,
      {
        job,
        ore: job === 'crystal' && bestOre(v.ores) >= 0 ? bestOre(v.ores) : undefined,
        count: v.alive.length,
        trees: job === 'wood' ? Math.max(1, 5 - v.wood) : 1,
      },
      target,
    )
  }
  const msg = defending || r.player.defending ? '' : work(r.player, dt, night(r.time), v)
  if (!r.raid && !v.defending) work(v, dt * speeds[r.level], night(r.time))
  if (msg && !r.pending) r.message = msg
  if (day(r.time + dt) !== day(r.time)) {
    for (const side of [v, r.player]) {
      const value = side.fire ? 6 : 3
      const needed = Math.ceil(Math.max(0, side.alive.length * 3 - side.apples) / value)
      const hungry = side.fish < needed
      if (hungry && side.hungry) {
        loseWorker(side)
        if (side === r.player) {
          r.pending = null
          r.message = 'Wieśniak zmarł z głodu. Jego dom pozostaje pusty.'
        }
      }
      side.hungry = hungry
      side.fish = Math.max(0, side.fish - needed)
      side.apples = Math.max(0, side.apples - side.alive.length * 3)
    }
  }
  r.time += dt
}
