import * as T from 'three'
import {
  newRound,
  weather,
  count,
  reach,
  spacing,
  depth,
  halfWidth,
  place,
  categories,
  eggs,
  machines,
  hoeSize,
  work,
  move,
  step,
  buy,
  price,
  sell,
  value,
  upgrades,
  varieties,
  growth,
  unlocked,
  type Plot,
} from './game.ts'
import { createView } from './view.ts'

const g = newRound()
const view = createView(g)
const renderer = new T.WebGLRenderer({ canvas: document.querySelector('canvas')!, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
const panel = document.querySelector('dialog')!
const hint = document.querySelector('output')!
const keys = new Set<string>()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let destination: { x: number; z: number; plot?: Plot; stall?: boolean } | undefined
let placing = false
let note = 0
function say(text: string) {
  hint.textContent = text
  note = 3
}
const hoe = document.querySelector<HTMLButtonElement>('#hoe')!
for (const v of varieties.slice(3)) {
  const b = document.createElement('button')
  b.className = 'seed'
  b.title = v.name
  document.querySelector('#water')!.before(b)
}
const slots = document.querySelectorAll<HTMLButtonElement>('.seed')
let digging = true
function hud() {
  if (!count(g, g.selected)) digging = true
  const size = reach(g)
  document.querySelector('#water')!.textContent =
    size === 17 ? '💧 Całość' : '💧 ' + size + '×' + Math.min(5, size)
  document.querySelector<HTMLElement>('#water')!.hidden = !g.owned[4]
  document.querySelector<HTMLElement>('#waterKey')!.hidden = !g.owned[4]
  document.querySelector('#money')!.textContent = g.money + ' $'
  document.querySelector('#bag')!.textContent = 'Zbiory ' + g.bag.reduce((a, b) => a + b, 0)
  hoe.textContent = 'Motyka ×' + hoeSize(g)
  document.querySelector('#water')!.setAttribute('aria-pressed', String(placing))
  hoe.setAttribute('aria-pressed', String(digging && !placing))
  slots.forEach((b, i) => {
    const v = varieties[i]
    b.innerHTML = '<i style="background:#' + v.color.toString(16) + '"></i>' + v.name + ' × ' + count(g, i)
    b.setAttribute('aria-pressed', String(!placing && !digging && g.selected === i))
    b.hidden = i >= 3 && !count(g, i)
    if (i === g.selected && count(g, i)) b.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    b.disabled = !count(g, i)
  })
}
function button(text: string, action: () => void, disabled = false) {
  const b = document.createElement('button')
  b.textContent = text
  b.disabled = disabled
  b.onclick = action
  panel.append(b)
  return b
}
function visit(tool: boolean) {
  destination = { x: tool ? 2.85 : -2.85, z: 1.2 - halfWidth(g), stall: tool }
  say(tool ? 'Idę do sklepu…' : 'Idę na targ…')
}
function shop(tool: boolean, category?: (typeof categories)[number]) {
  placing = false
  hud()
  destination = undefined
  keys.clear()
  panel.innerHTML =
    '<h2>' + (category?.name ?? (tool ? 'Sklep' : 'Targ ziemniaków')) + ' · ' + g.money + ' $</h2>'
  if (!tool)
    button(
      'Sprzedaj zbiory  +' + value(g) + ' $',
      () => {
        say('Zarobiono ' + sell(g) + ' $')
        hud()
        shop(false)
      },
      !value(g),
    )
  if (category?.name === 'Pomocnicy do sadzenia') {
    panel.insertAdjacentHTML(
      'beforeend',
      '<div>Każdy sadzi na zaoranej ziemi. Bierze po jednym ziemniaku z plecaka.</div>',
    )
    for (const worker of g.workers) {
      const hired = g.owned[worker.id]
      const action = hired ? (worker.enabled ? 'Zatrzymaj' : 'Wznów') : worker.cost + ' $'
      const entry = button(
        worker.name + ' • ' + action,
        () => {
          if (hired) worker.enabled = !worker.enabled
          else if (!buy(g, worker.id, true)) return
          shop(true, category)
        },
        !hired && g.money < worker.cost,
      )
      const list = document.createElement('span')
      list.textContent = worker.kinds.map((i) => varieties[i].name).join(', ')
      entry.append(list)
      entry.className = 'worker'
      entry.style.borderLeft = '12px solid #' + worker.color.toString(16).padStart(6, '0')
    }
    button('Wszystkie kategorie', () => shop(true))
  } else if (tool && !category) {
    for (const c of categories) button(c.icon + '  ' + c.name, () => shop(true, c))
  } else {
    const equipment = tool && category?.name !== 'Ziemniaki'
    const items = equipment ? upgrades : varieties
    items.forEach((v, i) => {
      if (category && !category.items.includes(i)) return
      const cost = price(g, i, equipment)
      const owned = equipment && g.owned[i]
      const label = equipment
        ? v.name
        : (cost < v.cost ? 'Na start • ' : 'Kup • ') + v.name + ' (sprzedaż ' + varieties[i].value + ' $)'
      const entry = button(
        label + (owned ? ' ✓' : ' • ' + cost + ' $'),
        () => {
          if (!buy(g, i, equipment)) return
          if (equipment) resize()
          if (!equipment) digging = false
          hud()
          if (equipment && eggs.includes(i)) {
            panel.close()
            say('Z jaja wykluwa się ' + v.name.split(' •')[0] + '!')
          } else if (equipment && machines.includes(i)) {
            panel.close()
            chooseMachine()
          } else if (equipment) shop(true, category)
          else {
            panel.close()
            say('Kliknij pole, żeby je zaorać i zasadzić ziemniaka')
          }
        },
        owned || g.money < cost,
      )
      if (equipment && eggs.includes(i)) entry.classList.add('egg', 'egg' + i)
      if (!equipment) {
        entry.style.borderLeft = '12px solid #' + varieties[i].color.toString(16).padStart(6, '0')
      }
    })
    if (category) button('Wszystkie kategorie', () => shop(true))
  }
  button('Wróć na farmę', () => panel.close())
  panel.scrollTop = 0
  if (!panel.open) panel.showModal()
}
function nearest(plots: Plot[]) {
  const dist = (p: Plot) => Math.hypot(p.x - g.x, p.z - g.z)
  return plots.sort((a, b) => dist(a) - dist(b))[0]
}
function chooseMachine() {
  if (!reach(g)) {
    say('Kup maszynę w sklepie')
    return
  }
  destination = undefined
  placing = !placing
  hud()
  say(placing ? 'Kliknij miejsce na polu, żeby postawić maszynę' : 'Maszyna zostaje na miejscu')
}
function act(p: Plot) {
  if (placing && place(g, p)) {
    placing = false
    hud()
    say('Maszyna sama podlewa co 2 sekundy')
    return
  }
  if (p.kind >= 0 && p.age < growth) {
    say('Jeszcze rośnie…')
    return
  }
  if (digging && p.tilled && p.kind < 0 && count(g, g.selected)) {
    say('Wybierz ziemniaka na dole')
    return
  }
  say(work(g, p))
  digging = !count(g, g.selected)
  view.celebrate(p)
  hud()
}
function resize() {
  const w = innerWidth,
    h = innerHeight
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(w, h)
  view.resize(w, h)
}
const home = document.querySelector<HTMLButtonElement>('#home')!
home.onclick = () => {
  destination = undefined
  keys.clear()
  g.x = -3.2
  g.z = 1.2
  g.angle = 1.15
  placing = false
  hud()
  say('Jesteś na farmie!')
}
function labels() {
  home.hidden = Math.abs(g.x) < halfWidth(g) && Math.abs(g.z) < halfWidth(g)
  for (const s of [-1, 1]) {
    const point = new T.Vector3(s * 2.85, 2.12, -halfWidth(g) - 0.35).project(view.camera)
    const b = document.querySelector<HTMLElement>(s < 0 ? '#market' : '#shop')!
    b.hidden = g.z < -halfWidth(g)
    point.x = T.MathUtils.clamp(point.x, -0.78, 0.78)
    point.y = T.MathUtils.clamp(point.y, -0.45, 0.61)
    b.style.left = (point.x + 1) * 50 + '%'
    b.style.top = (1 - point.y) * 50 + '%'
  }
}
renderer.domElement.onpointerdown = (e) => {
  const ray = new T.Raycaster()
  ray.setFromCamera(
    new T.Vector2((2 * e.clientX) / innerWidth - 1, 1 - (2 * e.clientY) / innerHeight),
    view.camera,
  )
  const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -0.12), new T.Vector3())
  if (!hit) return
  const crop = view.pick(ray)
  if (
    !crop &&
    hit.z < -halfWidth(g) &&
    hit.z > -halfWidth(g) - 12 &&
    Math.abs(hit.x) < 4.8 &&
    g.z > -halfWidth(g) - 0.1
  ) {
    visit(hit.x > 0)
    return
  }
  const plot =
    crop ??
    g.plots.find(
      (p) => unlocked(g, p) && Math.abs(p.x - hit.x) <= spacing / 2 && Math.abs(p.z - hit.z) <= depth / 2,
    )
  if (plot && placing) {
    act(plot)
    return
  }
  if (plot && plot.kind >= 0 && plot.age >= growth) {
    destination = undefined
    act(plot)
    return
  }
  destination = plot
    ? { x: plot.x + (plot.x > 0 ? -1.14 : 1.14), z: plot.z + 0.16, plot }
    : { x: hit.x, z: hit.z }
}
window.onkeydown = (e) => {
  if (panel.open) return
  const k = e.key.toLowerCase()
  if (k === ' ' || k.startsWith('arrow')) e.preventDefault()
  if (e.repeat) return
  keys.add(k)
  if (k === ' ') chooseMachine()
  if (k === 'e') {
    if (g.z < 1.35 - halfWidth(g) && g.z > -halfWidth(g) - 0.2 && Math.abs(Math.abs(g.x) - 2.85) < 1.6)
      shop(g.x > 0)
    else if (Math.abs(g.x) < halfWidth(g) && Math.abs(g.z) < halfWidth(g))
      act(nearest(g.plots.filter((p) => unlocked(g, p))))
  }
}
window.onkeyup = (e) => keys.delete(e.key.toLowerCase())
window.onblur = () => keys.clear()
function walk(dt: number) {
  const held = (a: string, b: string) => Number(keys.has(a) || keys.has(b))
  const dx = held('d', 'arrowright') - held('a', 'arrowleft')
  const dz = held('s', 'arrowdown') - held('w', 'arrowup')
  if (dx || dz) {
    destination = undefined
    move(g, dx, dz, dt)
    return true
  }
  if (!destination) return false
  const { x, z, plot, stall } = destination
  move(g, x - g.x, z - g.z, dt)
  if (Math.hypot(x - g.x, z - g.z) < 0.04) {
    destination = undefined
    if (stall !== undefined) {
      g.angle = Math.PI
      note = 0
      shop(stall)
      return false
    }
    if (plot) {
      g.angle = plot.x > 0 ? 1.37 : -1.37
      act(plot)
    }
  }
  return true
}
const forecast = document.querySelector<HTMLElement>('#forecast')!
function update(dt: number) {
  const sky = weather(g.seconds)
  forecast.hidden = sky === 'clear'
  const info = sky === 'rain' ? '🌧 Deszcz · wzrost ×2' : '☀ Susza · bez wody 2× dłużej'
  if (forecast.textContent !== info) forecast.textContent = info
  const picked = step(g, dt, (plot, name) => {
    view.celebrate(plot)
    say(name + ' sadzi • ' + varieties[plot.kind].name + ' (−1 z plecaka)')
    hud()
  })
  for (const p of picked) {
    view.celebrate(p)
    digging = false
    say('Stworek zebrał 3 ziemniaki!')
    hud()
  }
  note -= dt
  if (note <= 0) {
    const message = !home.hidden
      ? 'Spacer • WASD lub kliknij trawę'
      : placing
        ? 'Kliknij miejsce na polu'
        : g.plots.some((p) => p.age >= growth)
          ? 'Kliknij dojrzałe ziemniaki, żeby je zebrać'
          : g.seeds.some(Boolean)
            ? 'Kliknij pole, żeby orać lub sadzić'
            : g.plots.some((p) => p.kind >= 0)
              ? g.sprinkler >= 0
                ? 'Maszyna podlewa automatycznie'
                : sky === 'dry'
                  ? 'Ziemniaki rosną wolniej'
                  : 'Ziemniaki rosną same…'
              : value(g)
                ? 'Posadź zebrane ziemniaki lub sprzedaj je na targu'
                : 'Kliknij Targ i kup ziemniaka za ' + price(g, 0) + ' $'
    if (hint.textContent !== message) hint.textContent = message
  }
}
document.querySelector('#market')!.addEventListener('click', () => visit(false))
document.querySelector('#shop')!.addEventListener('click', () => visit(true))
document.querySelector('#water')!.addEventListener('click', () => chooseMachine())
hoe.onclick = () => {
  placing = false
  digging = true
  hud()
  say('Kliknij ziemię, żeby ją zaorać')
}
slots.forEach((b, i) => {
  b.onclick = () => {
    placing = false
    g.selected = i
    digging = false
    hud()
    say(varieties[i].name + ' • kliknij zaorany kwadrat, żeby posadzić')
  }
})
document.querySelector('#bagButton')!.addEventListener('click', () => {
  keys.clear()
  panel.innerHTML =
    '<h2>Twój koszyk</h2>' +
    varieties
      .map(
        (v, i) =>
          '<div>' + v.name + ' · do sadzenia ' + count(g, i) + ' · w tym na sprzedaż ' + g.bag[i] + '</div>',
      )
      .join('')
  button(value(g) ? 'Idź na targ • sprzedaż za ' + value(g) + ' $' : 'Idź na targ', () => {
    panel.close()
    visit(false)
  })
  button('Wróć na farmę', () => panel.close())
  panel.showModal()
})
document.querySelector('#restart')!.addEventListener('click', () => {
  panel.innerHTML = '<h2>Zacząć od nowa?</h2>'
  button('Tak, zacznij od 1 $', () => location.reload())
  button('Wróć', () => panel.close())
  panel.showModal()
})
window.onresize = resize
resize()
hud()
let last = performance.now()
renderer.setAnimationLoop((now) => {
  const dt = panel.open ? 0 : Math.min(0.1, (now - last) / 1000)
  last = now
  const walking = !panel.open && walk(dt)
  if (!panel.open) update(dt)
  view.draw(dt, reduced.matches, walking)
  labels()
  renderer.render(view.scene, view.camera)
})
