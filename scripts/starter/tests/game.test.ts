import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catchStar, goal, newRound } from '../src/game.ts'

test('Catches alternate sides and keep the star inside the play area', () => {
  for (const value of [0, 0.5, 1]) {
    let game = newRound()
    for (let i = 1; i < goal; i++) {
      const previous = game.target
      game = catchStar(game, () => value)
      const { x, y } = game.target
      assert.ok(x >= 0.2 && x <= 0.8 && y >= 0.27 && y <= 0.49)
      assert.ok(Math.abs(x - previous.x) > 0.1)
    }
  }
})

test('Win only once and restart from a fresh round', () => {
  let game = newRound()
  for (let i = 0; i < goal + 2; i++) game = catchStar(game, () => 0)
  assert.equal(game.points, goal)
  assert.equal(game.mode, 'won')
  const next = newRound()
  assert.equal(next.points, 0)
  assert.equal(next.mode, 'playing')
})
