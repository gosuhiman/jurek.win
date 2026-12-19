import { test } from 'node:test'
import assert from 'node:assert/strict'
import { raceLength, turboSpeed } from '../src/rules.ts'

test('Race lengths and turbo cutoff', () => {
  assert.equal(raceLength(0), 500)
  assert.equal(raceLength(5), 1500)
  assert.equal(turboSpeed(25, 9.99), 40)
  assert.equal(turboSpeed(25, 10), 25)
})
