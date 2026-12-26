import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createView } from '../src/view.ts'
import { newRound } from '../src/game.ts'

// Keep this check when changing the story. Exercise new spawn paths here too.
test('Visible models and effects use mapped surfaces or shaders during play', () => {
  const view = createView()
  const game = newRound()
  for (const [w, h] of [
    [960, 600],
    [390, 844],
  ]) {
    view.resize(w, h)
    game.time = 1
    game.player.plots.push({ x: -5, z: 2 })
    game.player.alive.push(game.player.homes++)
    game.player.fire = game.player.bridge = true
    view.draw(game, 0, false)
    view.celebrate()
    view.draw(game, 0.1, false)
    let models = 0,
      shaders = 0,
      particles = 0
    view.scene.traverseVisible((obj) => {
      if (!(obj instanceof T.Mesh || obj instanceof T.Points)) return
      for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) {
        if (mat instanceof T.ShaderMaterial) {
          shaders++
          continue
        }
        assert.ok(mat.map instanceof T.Texture, 'Missing map on ' + (obj.name || obj.geometry.type))
        if (obj instanceof T.Mesh) {
          models++
          const geometry: T.BufferGeometry = obj.geometry
          const { position, uv } = geometry.attributes
          assert.equal(uv?.count, position.count, 'UVs must cover each vertex')
        } else particles++
      }
    })
    assert.ok(models > 0 && shaders > 0 && particles > 0)
    view.draw(game, 0.7, false)
    view.scene.traverseVisible((obj) => assert.ok(!(obj instanceof T.Points), 'Wood particles should expire'))
  }
})

test('Late spawns get a texture and reduced motion suppresses the burst', () => {
  const view = createView()
  const game = newRound()
  view.resize(812, 375)
  view.draw(game, 0, false)
  const prop = new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ name: 'Stone' }))
  view.scene.add(prop)
  view.celebrate()
  view.draw(game, 0.016, true)
  assert.equal(prop.material.map?.name, 'rock')
  view.scene.traverseVisible((obj) => assert.ok(!(obj instanceof T.Points)))
})

test('robots, concrete, towers and impact effects have mapped surfaces without grass', () => {
  const view = createView(true)
  const r = newRound('Łatwy', true)
  r.blast = { age: 2.5, ids: [0, 1, 2], enemy: true }
  view.resize(960, 600)
  view.draw(r, 0.1, false)
  view.scene.traverseVisible((obj) => {
    if (!(obj instanceof T.Mesh) || !(obj.material instanceof T.MeshStandardMaterial)) return
    assert.ok(obj.material.map)
    assert.notEqual(obj.material.map.name, 'grass')
    assert.ok(obj.geometry.attributes.uv)
  })
})
