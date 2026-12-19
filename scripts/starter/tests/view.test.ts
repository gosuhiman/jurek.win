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
    assert.ok(view.resize(w, h) >= 44)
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
    view.scene.traverseVisible((obj) =>
      assert.ok(!(obj instanceof T.Points), 'Catch particles should expire'),
    )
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
