import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createView } from '../src/view.ts'
import { newRound } from '../src/game.ts'

// Keep this check when changing the story. Exercise new spawn paths here too.
test('Visible models and effects use mapped surfaces or shaders during play', () => {
  const game = newRound()
  const view = createView(game)
  game.owned.fill(true)
  game.plots[107].kind = 1
  game.plots[107].age = 6
  for (const [w, h] of [
    [960, 600],
    [390, 844],
  ]) {
    view.resize(w, h)
    view.draw(0, false)
    view.celebrate(game.plots[107])
    game.sprinkler = 107
    game.pulse = 1.6
    view.draw(0.1, false, true)
    let models = 0,
      particles = 0
    view.scene.traverseVisible((obj) => {
      if (!(obj instanceof T.Mesh || obj instanceof T.Points)) return
      for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) {
        if (mat instanceof T.ShaderMaterial) {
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
    assert.ok(models > 0 && particles > 0)
    view.draw(0.7, false)
    view.scene.traverseVisible((obj) =>
      assert.ok(!(obj instanceof T.Points), 'Harvest particles should expire'),
    )
  }
})

test('Late spawns get a texture and reduced motion suppresses the burst', () => {
  const game = newRound()
  const view = createView(game)
  game.owned.fill(true)
  game.plots[107].kind = 1
  game.plots[107].age = 6
  view.resize(812, 375)
  view.draw(0, false)
  const prop = new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ name: 'Stone' }))
  view.scene.add(prop)
  view.celebrate(game.plots[107])
  view.draw(0.016, true)
  assert.equal(prop.material.map?.name, 'rock')
  view.scene.traverseVisible((obj) => assert.ok(!(obj instanceof T.Points)))
})

test('Clicking the top potato targets its own harvest', () => {
  const game = newRound()
  const view = createView(game)
  const p = game.plots[144]
  p.kind = 0
  p.age = 6
  view.resize(1000, 700)
  view.draw(0, false)
  view.scene.updateMatrixWorld()
  const at = new T.Vector3(p.x, 0.55, p.z + 0.32).project(view.camera)
  const ray = new T.Raycaster()
  ray.setFromCamera(new T.Vector2(at.x, at.y), view.camera)
  assert.equal(view.pick(ray), p)
})

test('Only sweet potatoes grow orange leaves, even after replanting', () => {
  const game = newRound()
  const view = createView(game)
  const p = game.plots[144]
  p.tilled = true
  for (const kind of [0, 1, 2, 1, -1]) {
    p.kind = kind
    view.draw(0, false)
    let leaves = 0
    view.scene.traverseVisible((obj) => {
      if (obj instanceof T.Mesh && [0xff6816, 0xffa126].includes(obj.material.color.getHex())) leaves++
    })
    assert.equal(leaves, kind === 1 ? 6 : 0)
  }
})

test('Rain stops in dry weather and field expands equally on both axes', () => {
  const g = newRound(),
    v = createView(g)
  v.resize(900, 600)
  g.seconds = 30
  v.draw(0.1, false)
  const rain = v.scene.getObjectByName('Deszcz')!
  assert.equal(rain.visible, true)
  const field = v.scene.getObjectByName('Pole')!
  const before = field.scale.clone()
  g.seconds = 177
  g.owned[1] = true
  v.draw(0.1, false)
  assert.equal(rain.visible, false)
  assert.equal(field.position.x, 0)
  assert.ok(field.scale.x > before.x)
  assert.equal(field.scale.z, field.scale.x)
})

test('Tilled soil is one flat square block and remains visible when ripe', () => {
  const g = newRound(),
    v = createView(g)
  const p = g.plots[144]
  p.tilled = true
  p.kind = 0
  p.age = 6
  v.draw(0, false)
  const squares: T.Mesh[] = []
  v.scene.traverseVisible((o) => {
    if (o instanceof T.Mesh && o.name === 'Zaorany kwadrat') squares.push(o)
  })
  assert.equal(squares.length, 1)
  const size = new T.Box3().setFromObject(squares[0]).getSize(new T.Vector3())
  assert.equal(size.x, size.z)
  assert.ok(size.y < 0.05)
})
