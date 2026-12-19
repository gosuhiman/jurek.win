import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wrap, rewardFor } from '../src/rules.ts'

test('Space wraps on both sides and smaller targets give fewer points', () => {
  assert.equal(wrap(36, 68), -32)
  assert.equal(wrap(-36, 68), 32)
  assert.equal(rewardFor(-1, 0), 1)
  assert.equal(rewardFor(-1, 2), 0.25)
})
