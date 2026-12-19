import { test } from 'node:test'
import assert from 'node:assert/strict'
import { raceLength, turboSpeed } from '../src/rules.ts'

test('Race lengths and turbo cutoff', () => {
  assert.equal(raceLength(0), 500)
  assert.equal(raceLength(5), 1500)
  assert.equal(turboSpeed(25, 9.99), 40)
  assert.equal(turboSpeed(25, 10), 25)
})

import { center, heading, routeEnd } from '../src/route.ts'

test('Cars face along the road through bends and beyond the last finish', () => {
  assert.ok(routeEnd > raceLength(5))
  for (let s = 0; s <= routeEnd; s++) {
    const slope = (center(s + 0.01) - center(s - 0.01)) / 0.02
    assert.ok(Math.abs(Math.tan(heading(s)) + slope) < 1e-6)
  }
})
