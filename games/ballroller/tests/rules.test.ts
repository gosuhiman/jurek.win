import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSurface } from '../src/surface.ts'

test('A dip has a floor, a hole does not', () => {
  const surface = createSurface(['DO#'], 8)
  assert.equal(surface.surfaceAt(-8, 0), -0.55)
  assert.equal(surface.inHole(-8, 0), false)
  assert.equal(surface.inHole(0, 0), true)
  assert.equal(surface.inHole(2, 0), false)
})
