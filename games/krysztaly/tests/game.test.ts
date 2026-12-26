import { ores, rollOre } from '../src/minerals.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { squadSize, crystalCount, hitCrystal, nearestTree } from '../src/rules.ts'
import { guardId, command, seekWood, result, newRound, step, free } from '../src/game.ts'
test('five trees per new house, no bridge spawn', () => {
  const r = newRound()
  command(r, 'Zetnij pięć drzew')
  for (let i = 0; i < 4; i++) step(r, 3)
  assert.equal(r.player.wood, 4)
  step(r, 3)
  command(r, 'Zbuduj domek')
  step(r, 15)
  assert.equal(r.player.wood, 0)
  assert.equal(free(r.player), 2)
  r.player.wood = 3
  command(r, 'Zbuduj most')
  step(r, 3)
  assert.ok(r.player.bridge)
  assert.equal(free(r.player), 2)
})
test('night doubles gathering and fewer workers need approval', () => {
  const r = newRound()
  r.time = 40
  command(r, 'Niech dziesięć wieśniaków zbierze jabłka')
  assert.equal(free(r.player), 1)
  command(r, 'tak')
  step(r, 6)
  assert.equal(r.player.apples, 9)
  step(r, 6)
  assert.equal(r.player.apples, 18)
})
test('empty homes never refill and can be salvaged once', () => {
  const r = newRound()
  r.player.alive.push(r.player.homes++)
  r.player.apples = 0
  r.time = 59
  step(r, 1)
  r.time = 119
  step(r, 1)
  assert.deepEqual(r.player.alive, [0])
  command(r, 'Rozbierz pusty domek')
  step(r, 4)
  command(r, 'Rozbierz pusty domek')
  step(r, 4)
  assert.equal(r.player.wood, 5)
  assert.deepEqual(r.player.removed, [1])
})

test('exact tree, boat and mine requirements', () => {
  const r = newRound()
  command(r, 'Zetnij drzewo', 4)
  step(r, 3)
  assert.deepEqual(r.player.felled, [4])
  command(r, 'Zetnij drzewo', 4)
  assert.equal(free(r.player), 1)
  r.player.wood = 5
  command(r, 'P – Zbuduj kopalnię')
  assert.equal(r.player.wood, 5)
  command(r, 'Zbierz kamienie')
  step(r, 3)
  command(r, 'P – Zbuduj kopalnię')
  step(r, 9)
  assert.ok(r.player.mine)
  assert.equal(r.player.stones, 0)
  assert.equal(r.player.wood, 3)
  command(r, 'A – Zbuduj łódkę')
  step(r, 6)
  assert.ok(r.player.boat)
  assert.equal(r.player.wood, 0)
  command(r, 'Wydobądź żelazo')
  step(r, 3)
  command(r, 'Zrób dzidę')
  step(r, 3)
  r.player.alive.push(r.player.homes++)
  command(r, 'J – Idź na wroga')
  step(r, 12)
  assert.ok(r.rival.crystal < 80)
  assert.equal(r.rival.alive.length, 0)
})
test('losing the crystal or last villager stops orders and time', () => {
  for (const crystal of [true, false]) {
    const r = newRound()
    if (crystal) {
      r.rival.alive.push(r.rival.homes++)
      r.player.crystal = 35
      r.time = r.nextRaid
      step(r, 14)
      assert.equal(r.player.crystal, 0)
    } else r.player.alive = []
    const time = r.time
    command(r, 'Zetnij drzewo')
    step(r, 4)
    assert.equal(r.time, time)
    assert.equal(r.player.jobs.length, 0)
  }
})

test('two villagers halve work time, including at night', () => {
  const r = newRound()
  r.player.wood = 5
  command(r, 'Zbuduj domek')
  step(r, 15)
  command(r, 'Zbierz kamienie')
  step(r, 1.49)
  assert.equal(r.player.stones, 0)
  step(r, 0.01)
  assert.equal(free(r.player), 2)
  r.player.wood = 2
  command(r, 'Zbuduj kopalnię')
  step(r, 4.5)
  assert.ok(r.player.mine)
  r.time = 40
  command(r, 'Niech dwóch wieśniaków łowi ryby')
  step(r, 5.9)
  assert.equal(r.player.fish, 0)
  step(r, 0.1)
  assert.equal(free(r.player), 2)
  command(r, 'Niech jeden wieśniak zbierze jabłka')
  assert.equal(free(r.player), 1)
})

test('the whole village pauses work and intercepts five attackers', (t) => {
  t.mock.method(Math, 'random', () => 0.1)
  const r = newRound()
  r.nextRaid = 0
  r.rival.alive = [0, 1, 2, 3, 4, 5]
  r.rival.homes = 6
  r.player.spears = 1
  command(r, 'Zetnij pięć drzew')
  step(r, 1)
  assert.equal(r.raiders, 5)
  command(r, 'J – Idź na wroga')
  assert.ok(r.player.defending)
  step(r, 7)
  step(r, 1.99)
  assert.equal(r.raiders, 5)
  step(r, 0.01)
  assert.equal(r.raiders, 4)
  step(r, 8)
  assert.deepEqual(r.rival.alive, [0])
  assert.equal(r.player.crystal, 100)
  assert.equal(r.raid, 0)
  assert.equal(r.player.wood, 0)
  step(r, 2)
  assert.equal(r.player.wood, 1)
})
test('unarmed interception takes ten seconds and captures the boat', () => {
  const r = newRound()
  r.nextRaid = 0
  r.rival.alive.push(r.rival.homes++)
  step(r, 1)
  command(r, 'Idź do wroga')
  step(r, 7)
  step(r, 9.99)
  assert.equal(r.raiders, 1)
  assert.equal(r.player.boat, false)
  step(r, 0.01)
  assert.ok(r.player.boat)
  assert.equal(r.player.crystal, 100)
  assert.equal(r.rival.crystal, 100)
})

test('only the selected villager takes the nearest unclaimed tree', () => {
  const r = newRound()
  const v = r.player
  v.alive.push(1)
  v.plots.push({ x: -6, z: 0 })
  v.homes++
  const target = nearestTree(v, { x: -5.8, z: 1.22 })
  assert.ok(seekWood(r, 1))
  assert.deepEqual(v.jobs[0].ids, [1])
  assert.equal(v.jobs[0].target, target)
  assert.ok(!seekWood(r, 1))
  assert.ok(seekWood(r, 0))
  assert.notEqual(v.jobs[1].target, target)
  step(r, 3)
  assert.ok(v.felled.includes(target))
})
test('every third expedition allows another crystal at six stones', () => {
  const r = newRound()
  r.player.mine = true
  for (let i = 0; i < 3; i++) {
    command(r, 'Wydobądź żelazo')
    step(r, 3)
  }
  assert.equal(r.player.gems, 1)
  r.player.stones = 5
  command(r, 'Zbuduj kryształ')
  assert.equal(free(r.player), 1)
  r.player.stones++
  command(r, 'Zbuduj kryształ')
  step(r, 3)
  assert.equal(r.player.stones + r.player.gems, 0)
  assert.equal(crystalCount(r.player), 2)
  hitCrystal(r.player, 120)
  assert.equal(result(r), '')
  assert.equal(crystalCount(r.player), 1)
  hitCrystal(r.player, 100)
  assert.match(result(r), /Przegrana/)
})
test('rival builds and fights with the same resources', () => {
  const r = newRound()
  for (let i = 0; i < 1000; i++) step(r, 0.1)
  const v = r.rival
  assert.ok(v.mine && v.boat && v.bridge && v.fire && v.spears)
  assert.equal(crystalCount(v), 2)
  hitCrystal(v, 100)
  assert.equal(result(r), '')
  r.player.alive.push(r.player.homes++)
  command(r, 'Idź na wroga')
  step(r, 4)
  assert.deepEqual(r.player.alive, [0])
  assert.equal(v.crystal, v.crystalMax)
  assert.ok(v.crystalMax >= 150)
})
test('difficulty changes only the rival work speed', () => {
  const sizes = ['Łatwy', 'Średni', 'Trudny'] as const
  const homes = sizes.map((level) => {
    const r = newRound(level)
    command(r, 'Zetnij pięć drzew')
    for (let i = 0; i < 400; i++) step(r, 0.1)
    assert.equal(r.player.wood, 5)
    return r.rival.homes
  })
  assert.ok(homes[0] < homes[1] && homes[1] < homes[2])
})

test('modern concrete homes and one bomb per settlement', () => {
  const r = newRound('Średni', true)
  command(r, 'Wydobądź 5 porcji betonu')
  for (let i = 0; i < 5; i++) step(r, 3)
  assert.equal(r.player.wood, 5)
  command(r, 'Zbuduj domek')
  step(r, 15)
  assert.equal(r.player.homes, 2)
  assert.equal(r.player.wood, 0)
  r.rival.homes = 4
  r.rival.alive = [0, 1, 2, 3]
  command(r, 'Bomba atomowa')
  step(r, 2)
  assert.deepEqual(r.rival.removed, [1, 2, 3])
  assert.deepEqual(r.rival.alive, [0])
  step(r, 2)
  command(r, 'Bomba atomowa')
  assert.equal(r.blast, null)
  const classic = newRound()
  classic.rival.homes = 4
  command(classic, 'Bomba atomowa')
  assert.equal(classic.blast, null)
})

test('rarer finds produce faster picks or more durable reserve crystals', () => {
  assert.deepEqual([0, 0.649, 0.65, 0.899, 0.9, 0.999].map(rollOre), [0, 0, 1, 1, 2, 2])
  for (const [i, ore] of ores.entries()) {
    const r = newRound()
    const v = r.player
    v.mine = true
    v.ores[i] = 1
    v.stones = 6
    command(r, ore.name + ' • Kilof')
    step(r, 3)
    assert.equal(v.pick, i)
    command(r, ore.name + ' • Kryształ')
    assert.equal(v.stones, 6)
    assert.equal(free(v), 1)
    command(r, 'Wydobądź żelazo')
    step(r, 3 / ore.speed - 0.01)
    assert.equal(v.iron, 0)
    step(r, 0.01)
    assert.equal(v.iron, 1)
    assert.equal(
      v.ores.reduce((a, b) => a + b),
      1,
    )
    v.ores[i]++
    command(r, ore.name + ' • Kryształ')
    step(r, 3)
    hitCrystal(v, 100)
    assert.equal(v.crystal, ore.hp)
    hitCrystal(v, 100)
    assert.equal(v.crystal, ore.hp - 100)
    assert.equal(result(r), '')
  }
})

test('raid sizes vary and always leave a guard at home', () => {
  for (const size of [3, 10, 20]) assert.equal(squadSize(size + 1, 0.2), size)
  assert.equal(squadSize(21, 0.6), 3)
  assert.equal(squadSize(21, 0.77), 10)
  for (let n = 1; n < 40; n++)
    for (const roll of [0, 0.5, 0.61, 0.8, 0.999]) assert.ok(squadSize(n, roll) < n)
  const r = newRound()
  r.nextRaid = 0
  step(r, 1)
  assert.equal(r.raid, 0)
  assert.equal(r.raiders, 0)
})
test('rival can grow past twenty residents', () => {
  const r = newRound()
  r.nextRaid = 1000
  r.player.apples = 200
  for (let i = 0; i < 3500; i++) step(r, 0.1)
  assert.ok(r.rival.alive.length >= 21)
})

test('recall cancels combat without stopping the lumberjack', () => {
  const r = newRound()
  r.player.alive.push(r.player.homes++)
  r.player.alive.push(r.player.homes++)
  command(r, 'Niech jeden wieśniak zetnie pięć drzew')
  command(r, 'Idź na wroga')
  step(r, 2.5)
  command(r, 'R – Wracajcie')
  assert.equal(free(r.player), 0)
  step(r, 0.5)
  assert.equal(r.player.wood, 1)
  step(r, 1.5)
  assert.equal(free(r.player), 2)
  assert.equal(r.rival.crystal, 100)
  assert.equal(r.rival.alive.length, 1)
  assert.equal(r.player.jobs[0].job, 'wood')
})
test('early retreat returns from the current position', () => {
  const r = newRound()
  r.player.alive.push(r.player.homes++)
  command(r, 'Idź na wroga')
  step(r, 0.4)
  command(r, 'Wracaj!')
  step(r, 0.4)
  assert.equal(free(r.player), 2)
  assert.equal(r.rival.crystal, 100)
})

test('outgoing attacks reserve one guard even for a numerical order', () => {
  for (const modern of [true, false]) {
    const r = newRound('Średni', modern)
    command(r, 'Idź na wroga')
    assert.equal(r.player.jobs.length, 0)
    assert.match(r.message, /drugi domek/)
    r.player.alive.push(r.player.homes++)
    r.player.alive.push(r.player.homes++)
    command(r, 'Niech 3 roboty zaatakują wroga')
    assert.equal(r.pending?.count, 2)
    command(r, 'Tak')
    assert.deepEqual(r.player.jobs[0].ids, [1, 2])
    assert.equal(guardId(r.player), 0)
    assert.equal(free(r.player), 0)
    assert.ok(!seekWood(r, 0))
    command(r, 'Wracajcie')
    step(r, 0.2)
    assert.equal(free(r.player), 3)
  }
})
