import { test } from 'node:test'
import assert from 'node:assert/strict'
import { remainingHearts, chaseOver } from '../src/rules.ts'

test('The chase ends at zero hearts or ten dodges', () => {
  assert.equal(remainingHearts(1, 'monster'), 0)
  assert.equal(remainingHearts(3, 'laser'), 2)
  assert.equal(chaseOver(0, 5), true)
  assert.equal(chaseOver(1, 9), false)
  assert.equal(chaseOver(1, 10), true)
})
