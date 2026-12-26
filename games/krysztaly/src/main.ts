import * as T from 'three'
import { boatCost } from './map.ts'
import { ores, speed } from './minerals.ts'
import { crystalCount } from './rules.ts'
import { guardId, seekWood, result, mark, command, newRound, step, day, night, free } from './game.ts'
import { createView } from './view.ts'
const canvas = document.querySelector('canvas')!
const form = document.querySelector('form')!
const input = document.querySelector('input')!
const nav = document.querySelector('nav')!
const page = document.querySelector('main')!
const pouch = document.createElement('div')
pouch.id = 'pouch'
nav.before(pouch)
const stats = document.querySelector('#stats')!
const rival = document.querySelector('#rival')!
const clock = document.querySelector('strong')!
const info = document.querySelector('output')!
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.setPixelRatio(Math.min(2, devicePixelRatio))
const classic = createView()
let future: ReturnType<typeof createView> | undefined
let view = classic
function changeWorld(modern: boolean) {
  if (modern) future ??= createView(true)
  view = modern && future ? future : classic
  view.camera.zoom = 1
  view.resize(Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight))
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let round = newRound(),
  running = false,
  switching = false
new ResizeObserver(() => {
  const w = canvas.clientWidth,
    h = Math.max(1, canvas.clientHeight)
  renderer.setSize(w, h, false)
  view.resize(w, h)
}).observe(canvas)
let river = false
const menu = document.querySelector('dialog')!
const world = menu.querySelector<HTMLInputElement>('[value="future"]')!
menu.onchange = () => changeWorld(world.checked)
menu.oncancel = (e) => e.preventDefault()
menu.querySelectorAll('button').forEach((button) => {
  button.onclick = () => {
    const level = button.dataset.level
    if (level === 'Łatwy' || level === 'Średni' || level === 'Trudny') {
      round = newRound(level, world.checked)
      changeWorld(round.modern)
      menu.close()
      save()
    }
  }
})
const saveKey = 'osada-1'
function save() {
  try {
    if (menu.open) {
      sessionStorage.removeItem(saveKey)
      return
    }
    sessionStorage.setItem(saveKey, JSON.stringify(round))
  } catch {
    return
  }
}
try {
  const saved: unknown = JSON.parse(sessionStorage.getItem(saveKey) ?? 'null')
  if (
    saved &&
    typeof saved === 'object' &&
    'time' in saved &&
    typeof saved.time === 'number' &&
    'player' in saved &&
    'rival' in saved
  ) {
    const defaults = newRound()
    round = Object.assign(newRound(), saved)
    round.player = Object.assign(defaults.player, round.player)
    round.rival = Object.assign(defaults.rival, round.rival)
    running = round.time > 0 || round.player.jobs.length > 0
  }
} catch {
  round = newRound()
}
if (round.modern) {
  world.checked = true
  changeWorld(true)
}
if (!running) menu.showModal()
window.addEventListener('pagehide', save)
let savedAt = 0
const mine = () => (round.player.mine ? 'Wydobądź żelazo i minerał' : 'Zbuduj kopalnię')
function issue(text: string, selected?: number) {
  if (switching || !text.trim()) return
  river = false
  command(round, text, selected)
  running = true
  input.value = ''
}
canvas.oncontextmenu = (e) => e.preventDefault()
function point(e: MouseEvent) {
  const b = canvas.getBoundingClientRect()
  return view.pick((2 * (e.clientX - b.left)) / b.width - 1, 1 - (2 * (e.clientY - b.top)) / b.height)
}
canvas.onpointerdown = (e) => {
  if (switching || result(round) || round.pending) return
  input.blur()
  const hit = point(e)
  river = false
  if (e.button === 0 && hit.worker >= 0) {
    if (seekWood(round, hit.worker)) running = true
    return
  }
  if (e.button === 2) mark(round, hit.ground)
  else if (hit.tree >= 0) issue('Zetnij drzewo', hit.tree)
  else river = hit.river
}
canvas.onpointermove = (e) => {
  if (e.buttons === 2 && !switching && !result(round) && !round.pending) mark(round, point(e).ground)
}
canvas.onwheel = (e) => {
  e.preventDefault()
  view.camera.zoom = T.MathUtils.clamp(view.camera.zoom * Math.exp(-e.deltaY * 0.001), 0.46, 2)
  view.camera.updateProjectionMatrix()
}
window.addEventListener('keydown', (e) => {
  if (menu.open || e.repeat || e.ctrlKey || e.altKey || e.metaKey || round.pending || result(round)) return
  if (e.key === 'Escape') {
    river = false
    input.blur()
    return
  }
  if (e.target === input) return
  const key = e.key.toLowerCase()
  if (key === 'r') issue('Wracajcie')
  if (key === 'j') issue('Idź na wroga')
  if (key === 'p') issue(mine())
  if (river && key === 'a') issue('Zbuduj łódkę')
  if (river && key === 'b') issue('Łów ryby')
})
let previous = ''
function buttons() {
  const v = round.player
  const actions: string[] = []
  if (!result(round)) {
    if (round.pending) actions.push('Tak', 'Nie')
    else if (round.raid && !v.defending) actions.push('J – Idź na wroga')
    else if (river && !v.defending) actions.push('A – Zbuduj łódkę', 'B – Łów ryby', 'Wróć')
    else if (free(v)) {
      actions.push(round.modern ? 'Wydobądź 5 porcji betonu' : 'Zetnij pięć drzew')
      if (
        round.modern &&
        !round.usedBomb &&
        !round.blast &&
        round.rival.homes - round.rival.removed.length >= 3
      )
        actions.push('Bomba atomowa')
      if (v.gems && v.stones >= 6) actions.push('Zbuduj kryształ')
      if (v.wood >= 5 && !v.jobs.some((j) => j.job === 'build')) actions.push('Zbuduj domek')
      if (v.iron) actions.push('Zrób dzidę')
      if ((v.mine || (v.stones >= 3 && (v.shovels || v.wood >= 2))) && !v.jobs.some((j) => j.job === 'mine'))
        actions.push('P – ' + mine())
      actions.push('J – Idź na wroga', 'Zbierz jabłka', 'Łów ryby', 'Zbierz kamienie')
      if (!v.bridge && v.wood >= 3 && !v.jobs.some((j) => j.job === 'bridge')) actions.push('Zbuduj most')
      if (v.boat || v.bridge) actions.push('Przejdź na drugi brzeg')
      if (!v.fire && v.wood && v.flint && v.stones >= 3) actions.push('Rozpal ognisko')
      if (v.homes - v.removed.length > v.alive.length) actions.push('Rozbierz pusty domek')
    }
  }
  const attack = v.jobs.find((t) => t.job === 'attack')
  if (!result(round) && (attack || v.defending)) {
    const index = actions.indexOf('J – Idź na wroga')
    if (index >= 0) actions.splice(index, 1)
    if (!attack?.returning) actions.unshift('R – Wracajcie')
  }
  const mineralActions: string[] = []
  if (v.mine && !round.pending && !river && !round.raid && !result(round) && free(v)) {
    ores.forEach((ore, i) => {
      if (!v.ores[i]) return
      if (i > v.pick && !v.jobs.some((t) => t.job === 'pick'))
        mineralActions.push(ore.name + ' • Kilof ×' + ore.speed)
      if (v.stones >= 6) mineralActions.push(ore.name + ' • Kryształ ' + ore.hp + ' ❤')
    })
  }
  const signature = JSON.stringify([mineralActions, actions, v.wood >= boatCost, v.boat, free(v)])
  if (previous === signature) return
  previous = signature
  pouch.replaceChildren()
  for (const label of mineralActions) {
    const button = document.createElement('button')
    button.textContent = label
    button.onclick = () => issue(label)
    const ore = ores.find((o) => label.startsWith(o.name))
    if (ore) button.style.borderColor = '#' + ore.color.toString(16)
    pouch.append(button)
  }
  nav.replaceChildren()
  nav.scrollLeft = 0
  for (const label of actions) {
    const button = document.createElement('button')
    button.textContent = label
    button.disabled =
      label.startsWith('A –') && (v.boat || v.wood < boatCost || v.jobs.some((j) => j.job === 'boat'))
    button.onclick = () => {
      if (label === 'Wróć') river = false
      else issue(label)
    }
    nav.append(button)
  }
}
form.onsubmit = (e) => {
  e.preventDefault()
  issue(input.value)
}
document.querySelector('header button')!.addEventListener('click', () => {
  if (switching) return
  switching = true
  page.style.opacity = '0'
  setTimeout(
    () => {
      round = newRound('Średni', world.checked)
      menu.showModal()
      save()
      running = false
      river = false
      view.camera.zoom = 1
      view.camera.updateProjectionMatrix()
      buttons()
      input.value = ''
      page.style.opacity = '1'
      setTimeout(
        () => {
          switching = false
        },
        reduced.matches ? 0 : 170,
      )
    },
    reduced.matches ? 0 : 170,
  )
})
function modernText(s: string) {
  return s
    .replaceAll('👒', '🤖')
    .replaceAll('🪵', 'Beton')
    .replaceAll('wieśniaka', 'robota')
    .replaceAll('wieśniak', 'robot')
    .replaceAll('Wieśniak', 'Robot')
    .replaceAll('Kliknij drzewo', 'Kliknij beton')
    .replaceAll('Zetnij pięć drzew', 'Wydobądź 5 porcji betonu')
    .replaceAll('drewna z dwóch drzew', '2 porcji betonu')
    .replaceAll('drewna z', '')
    .replaceAll('drewnianą', 'metalową')
    .replaceAll('1 drzewa', '1 porcji betonu')
    .replaceAll('3 drzew', '3 porcji betonu')
    .replaceAll('inne drzewo', 'inne złoże')
    .replaceAll('dostępnych drzew', 'dostępnych złóż')
    .replaceAll('drewno z', 'beton z')
    .replaceAll('Drewno w stosie', 'Beton w składzie')
    .replaceAll('Idziemy po drewno', 'Wydobywamy beton')
    .replaceAll('Zetnij jeszcze', 'Wydobądź jeszcze')
    .replaceAll('Pozostało drzew', 'Pozostało porcji')
    .replaceAll('drzewo', 'porcję betonu')
    .replaceAll('drzewa', 'porcje betonu')
    .replaceAll('drzew', 'porcji betonu')
    .replaceAll('trawę', 'płytę')
}
function show() {
  const v = round.player
  const dark = night(round.time)
  clock.textContent = (dark ? '🌙 Noc ' : '☀️ Dzień ') + day(round.time)
  rival.textContent =
    '↑ ' +
    round.level +
    ' 🔴 ' +
    crystalCount(round.rival) +
    ' • ' +
    round.rival.crystal +
    '/' +
    round.rival.crystalMax +
    ' ❤ • 👒 ' +
    round.rival.alive.length +
    (round.raid ? ' • W domu ' + Math.max(0, round.rival.alive.length - round.raiders) : '')
  stats.textContent =
    '👒 ' +
    free(v) +
    '/' +
    v.alive.length +
    ' wolnych   🏠 ' +
    (v.homes - v.removed.length) +
    '   🪵 ' +
    v.wood +
    '   🍎 ' +
    v.apples +
    '   🐟 ' +
    v.fish +
    '   🪨 ' +
    v.stones +
    '   🔥 ' +
    v.flint +
    '   💎 ' +
    crystalCount(v) +
    ' • ' +
    v.crystal +
    '/' +
    v.crystalMax +
    ' ❤   Żelazo ' +
    v.iron +
    '   Dzidy ' +
    v.spears +
    '   Kryształy z kopalni ' +
    v.gems
  if (v.mine)
    stats.textContent +=
      '   ⛏ ×' + speed(v.pick) + '   ' + ores.map((ore, i) => ore.name + ' ' + v.ores[i]).join('   ')
  if (guardId(v) !== undefined) stats.textContent += '   🛡 W domu 1'
  const task = v.jobs[0]
  info.value =
    (!v.alive.length ? 'Pusta osada. Kliknij „Od nowa”.' : round.message) +
    (task?.job === 'wood' ? ' • Pozostało drzew ' + task.trees : '') +
    (task ? ' • Pracuje ' + task.count + ' 👒 • ' + Math.floor(task.progress * 100) + '%' : '') +
    (v.hungry ? ' ⚠ Głód! Zbierz jedzenie.' : dark ? '  •  Szukanie jedzenia trwa 2× dłużej.' : '')
  if (
    !task &&
    !round.message.includes('strażnik') &&
    !v.mine &&
    v.stones >= 3 &&
    !v.shovels &&
    v.wood < 2 &&
    !round.pending
  )
    info.value =
      'Kamienie gotowe! Zetnij jeszcze ' + (2 - v.wood) + ' ' + (v.wood ? 'drzewo' : 'drzewa') + ' na łopatę.'
  if (river) info.value = v.boat ? 'Masz już łódkę.' : 'Rzeka • Na łódkę potrzeba 3 drzew.'
  if (v.jobs.some((t) => t.returning)) info.value = 'Wojownicy wracają do osady!'
  if (round.rival.defending && round.rival.alive.length)
    info.value =
      'Obrońcy wychodzą z domów! • Rywale ' + round.rival.alive.length + ' • Dzidy ' + round.rival.spears
  if (round.raid && !round.pending)
    info.value = round.player.defending
      ? 'Obrona • Wrogowie ' +
        round.raiders +
        ' • Walczący ' +
        v.alive.length +
        ' • ' +
        Math.floor(round.fight) +
        ' s'
      : (round.onFoot ? 'Nadchodzi ' + round.raiders + ' wrogów!' : 'Wróg na łódce!') +
        ' Naciśnij J, żeby bronić osady.'
  if (round.recalled && round.raid) info.value = 'Obrońcy wrócili. Uwaga, wróg nadal atakuje!'
  if (round.modern) {
    stats.textContent = modernText(stats.textContent)
    rival.textContent = modernText(rival.textContent)
    if (
      !round.usedBomb &&
      !round.blast &&
      !task &&
      round.rival.homes - round.rival.removed.length < 3 &&
      !round.time
    )
      info.value = 'Wydobądź 5 porcji betonu na dom. Bomba od 3 domów rywala.'
    if (round.blast) info.value = round.blast.age < 2 ? 'Bomba atomowa! Cel • 3 domy' : round.message
  }
  if (result(round)) info.value = result(round) + ' Kliknij „Od nowa”.'
  if (round.modern) info.value = modernText(info.value)
  buttons()
}
let last = performance.now()
renderer.setAnimationLoop((now) => {
  const dt = Math.max(0, Math.min(0.2, (now - last) / 1000))
  last = now
  if (running && !switching && round.player.alive.length) step(round, dt)
  if (now - savedAt > 1000 && running) {
    save()
    savedAt = now
  }
  show()
  view.draw(round, dt, reduced.matches)
  renderer.render(view.scene, view.camera)
})
