import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  newRound,
  planters,
  eggs,
  weather,
  count,
  varieties,
  place,
  buy,
  price,
  work,
  water,
  step,
  sell,
  unlocked,
  move,
} from '../src/game.ts'

test('First dollar becomes three after a single harvest', () => {
  const g = newRound()
  assert.equal(buy(g, 1), false)
  assert.ok(buy(g, 0))
  assert.equal(g.money, 0)
  const p = g.plots[129]
  work(g, p)
  assert.equal(g.plots.filter((q) => q.tilled).length, 1)
  work(g, p)
  step(g, 5)
  work(g, p)
  assert.equal(sell(g), 0)
  step(g, 1)
  work(g, p)
  assert.equal(sell(g), 3)
  assert.equal(sell(g), 0)
  assert.equal(g.money, 3)
  assert.equal(newRound().money, 1)
})
test('Tools and pets work for the right plots and crops', () => {
  const g = newRound()
  g.money = 1400
  assert.equal(g.plots.filter((p) => unlocked(g, p)).length, 25)
  for (const i of [0, 1, 2]) assert.ok(buy(g, i, true))
  assert.equal(buy(g, 2, true), false)
  assert.equal(g.money, 980)
  assert.equal(g.plots.filter((p) => unlocked(g, p)).length, 49)
  work(g, g.plots[108])
  for (const i of [0, 1, 2]) {
    buy(g, i)
    work(g, g.plots[107 + i])
  }
  assert.equal(step(g, 6).length, 1)
  assert.deepEqual(g.bag.slice(0, 3), [3, 0, 0])
  buy(g, 3, true)
  assert.equal(step(g, 0.1).length, 0)
  assert.equal(step(g, 5).length + step(g, 5).length, 2)
  assert.equal(sell(g), 378)
  assert.equal(step(g, 10).length, 0)
  move(g, 0, 100, 10)
  assert.ok(g.z > 40)
  move(g, 100, 0, 10)
  assert.ok(g.x > 40)
})

test('Water requires a machine even for a single plant', () => {
  const g = newRound()
  for (const i of [111, 129, 147]) g.plots[i].kind = 0
  water(g, g.plots[129])
  assert.equal(g.plots[111].age, 0)
  assert.equal(g.plots[129].age, 0)
  g.money = 80
  buy(g, 5, true)
  water(g, g.plots[129])
  assert.equal(g.plots[111].age, 3)
  assert.equal(g.plots[129].age, 3)
})

test('Every seed yields exactly three of its own variety and nothing else', () => {
  for (const i of varieties.keys()) {
    const g = newRound()
    g.money = varieties[i].cost
    buy(g, i)
    const p = g.plots[144]
    work(g, p)
    work(g, p)
    step(g, 20)
    work(g, p)
    step(g, 20)
    assert.deepEqual(
      g.bag,
      varieties.map((_, k) => (k === i ? 3 : 0)),
    )
    assert.ok(g.seeds.every((n) => n === 0))
    assert.equal(p.kind, -1)
  }
})

test('Replant one of three harvested potatoes and sell just the two left', () => {
  const g = newRound()
  const p = g.plots[144]
  buy(g, 0)
  work(g, p)
  work(g, p)
  step(g, 6)
  work(g, p)
  assert.equal(count(g, 0), 3)
  assert.ok(p.tilled)
  work(g, p)
  assert.equal(count(g, 0), 2)
  assert.equal(sell(g), 2)
  assert.equal(count(g, 0), 0)
  step(g, 6)
  work(g, p)
  assert.equal(count(g, 0), 3)
})
test('Watering machines cover 1, 9 and 25 plots and cannot be downgraded', () => {
  for (const [i, n, cost] of [
    [4, 1, 20],
    [5, 9, 80],
    [6, 25, 240],
  ]) {
    const g = newRound()
    g.money = cost
    assert.ok(buy(g, i, true))
    assert.equal(g.money, 0)
    for (const p of g.plots) p.kind = 0
    water(g, g.plots[144])
    assert.equal(g.plots.filter((p) => p.age === 3).length, n)
    g.money = 100
    assert.equal(buy(g, 4, true), false)
  }
})

test('Sprinkler only runs when placed and can be moved', () => {
  const g = newRound()
  g.money = 80
  const p = g.plots[144]
  assert.equal(place(g, p), false)
  buy(g, 5, true)
  p.kind = 0
  step(g, 2)
  assert.equal(p.age, 2)
  place(g, p)
  step(g, 2)
  assert.equal(p.age, 6)
  place(g, g.plots[108])
  p.age = 0
  step(g, 2)
  assert.equal(p.age, 2)
})
test('Land and hoe upgrades are independent', () => {
  for (const [id, n] of [
    [7, 5],
    [8, 9],
    [9, 81],
    [10, 121],
  ]) {
    const g = newRound()
    g.money = 2000
    buy(g, id, true)
    work(g, g.plots[144])
    assert.equal(g.plots.filter((p) => p.tilled).length, id < 9 ? n : 1)
    assert.equal(g.plots.filter((p) => unlocked(g, p)).length, id < 9 ? 25 : n)
    assert.equal(g.owned[4], false)
  }
})
test('Pet reaches a ripe crop before harvesting and leaves the soil tilled', () => {
  const g = newRound()
  g.owned[2] = true
  const p = g.plots[129]
  p.kind = 0
  p.age = 6
  p.tilled = true
  step(g, 0.1)
  assert.equal(p.kind, 0)
  assert.ok(g.pets[0].x > -3)
  for (let i = 0; i < 50; i++) step(g, 0.1)
  assert.equal(count(g, 0), 3)
  assert.ok(p.tilled)
  work(g, p)
  assert.equal(p.kind, 0)
})

test('Extra eggs are separate and only the purchased pet walks', () => {
  for (const id of [11, 12, 13]) {
    const g = newRound()
    g.money = 2000
    buy(g, id, true)
    step(g, 0.1)
    assert.deepEqual(
      g.pets.filter((p) => p.walking).map((p) => p.id),
      [id],
    )
  }
})
test('New hoes, fields and machines scale independently', () => {
  for (const [i, n, m] of [
    [0, 12, 35],
    [1, 16, 55],
    [2, 25, 289],
  ]) {
    const g = newRound()
    g.money = 20000
    for (const id of [14 + i, 17 + i, 22]) assert.ok(buy(g, id, true))
    work(g, g.plots[144])
    assert.equal(g.plots.filter((p) => p.tilled).length, n)
    for (const p of g.plots) p.kind = 0
    water(g, g.plots[i === 2 ? 288 : 144])
    assert.equal(g.plots.filter((p) => p.age > 0).length, m)
  }
})

test('Rain doubles growth and drought halves growth only without water', () => {
  const g = newRound()
  const p = g.plots[144],
    q = g.plots[145]
  p.kind = q.kind = 0
  g.seconds = 30
  step(g, 1)
  assert.equal(p.age, 2)
  g.seconds = 177
  g.owned[4] = true
  place(g, p)
  step(g, 1)
  assert.equal(p.age, 3)
  assert.equal(q.age, 2.5)
  g.seconds = 189
  step(g, 1)
  assert.equal(q.age, 3.5)
})

test('Drought takes twelve seconds without a machine and six with one', () => {
  const g = newRound()
  g.seconds = 174
  const [a, b] = [g.plots[143], g.plots[144]]
  a.kind = b.kind = 0
  g.owned[4] = true
  place(g, a)
  for (let i = 0; i < 6; i++) step(g, 1)
  assert.equal(a.age, 6)
  assert.equal(b.age, 3)
  for (let i = 0; i < 6; i++) step(g, 1)
  assert.equal(b.age, 6)
})

test('The starting discount applies once per round and selling prices stay unchanged', () => {
  const g = newRound()
  assert.equal(price(g, 0), 1)
  assert.ok(buy(g, 0))
  assert.equal(price(g, 0), 2)
  g.money = 1
  assert.equal(buy(g, 0), false)
  g.money = 2
  assert.ok(buy(g, 0))
  assert.equal(g.money, 0)
  const sales = [1, 25, 100, 150, 200, 350, 500, 750, 1000, 2000, 3000, 5000, 8000]
  for (const [i, n] of sales.entries()) {
    assert.equal(price(g, i), 2 * n)
    assert.equal(varieties[i].value, n)
  }
})

test('Every equipment category charges the new prices', () => {
  const costs = [
    20, 200, 200, 300, 20, 80, 240, 70, 180, 600, 1600, 500, 900, 1700, 360, 700, 1500, 600, 1200, 3000, 3200,
    6400, 12800,
  ]
  for (const [i, cost] of costs.entries()) {
    const g = newRound()
    g.money = cost - 1
    assert.equal(buy(g, i, true), false)
    g.money = cost
    assert.ok(buy(g, i, true))
    assert.equal(g.money, 0)
  }
})

test('Each forty seconds includes one drought and one rain', () => {
  for (let start = 0; start < 160; start += 40) {
    const changes = Array.from({ length: 40 }, (_, i) => weather(start + i)).filter(
      (s, i, a) => s !== a[i - 1],
    )
    assert.deepEqual(changes, ['clear', 'dry', 'clear', 'rain'])
  }
})

test('Each upgrade adds a complete ring without moving planted crops', () => {
  const g = newRound()
  g.money = 50000
  const center = g.plots[144]
  center.kind = 1
  for (const [tier, id] of [1, 9, 10, 20, 21, 22].entries()) {
    assert.ok(buy(g, id, true))
    const active = g.plots.filter((p) => unlocked(g, p))
    const n = 7 + tier * 2
    assert.equal(active.length, n * n)
    assert.equal(new Set(active.map((p) => p.x)).size, n)
    assert.equal(new Set(active.map((p) => p.z)).size, n)
    assert.equal(center.kind, 1)
  }
})

test('Planters cost twice their matching egg and use one potato only at a prepared spot', () => {
  for (const [i, w] of planters.entries()) {
    const g = newRound()
    g.money = price(g, eggs[i], true) * 2
    assert.equal(buy(g, w.id, true), true)
    assert.equal(g.money, 0)
    assert.equal(g.owned.filter(Boolean).length, 1)
    const kind = w.kinds[0]
    const other = (kind + 6) % varieties.length
    g.bag[kind] = 1
    g.seeds[other] = 2
    step(g, 0.1)
    assert.equal(count(g, kind), 1)
    const p = g.plots[144]
    p.tilled = true
    g.plots[145].tilled = true
    step(g, 0.1)
    assert.equal(count(g, kind), 1)
    for (let j = 0; j < 50; j++) step(g, 0.1)
    assert.equal(count(g, kind), 0)
    assert.equal(count(g, other), 2)
    assert.equal(g.plots.filter((q) => q.kind === kind).length, 1)
    assert.equal(g.workers[i].walking, false)
  }
})
test('Pausing and selling while a worker walks cannot create free potatoes', () => {
  const g = newRound()
  const w = g.workers[0]
  g.owned[w.id] = true
  g.bag[0] = 1
  const p = g.plots[144]
  p.tilled = true
  step(g, 0.1)
  assert.equal(sell(g), 1)
  for (let i = 0; i < 30; i++) step(g, 0.1)
  assert.equal(p.kind, -1)
  w.enabled = false
  buy(g, 0)
  step(g, 3)
  assert.equal(p.kind, -1)
  w.enabled = true
  for (let i = 0; i < 30; i++) step(g, 0.1)
  assert.equal(p.kind, 0)
  assert.equal(count(g, 0), 0)
})
