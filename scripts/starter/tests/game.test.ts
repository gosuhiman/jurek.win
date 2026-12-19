import { test } from 'node:test'
import assert from 'node:assert/strict'
import { nextPosition } from '../src/game.ts'

test('The star stays inside the play area', () => {
  assert.deepEqual(
    nextPosition(() => 0),
    { left: 15, top: 30 },
  )
  assert.deepEqual(
    nextPosition(() => 1),
    { left: 85, top: 80 },
  )
})
