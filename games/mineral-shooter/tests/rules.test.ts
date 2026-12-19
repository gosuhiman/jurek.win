import { test } from 'node:test'
import assert from 'node:assert/strict'
import { approachTime } from '../src/rules.ts'

test('Zombie approach time decreases with depth and stays positive', () => {
  assert.equal(approachTime(0), 16)
  assert.equal(approachTime(3), 10)
  assert.ok(approachTime(20) < approachTime(3))
  assert.ok(approachTime(150) > 4)
})
