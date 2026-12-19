import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { surfaces } from '../../../graphics/surfaces.ts'
import { laser } from '../../../graphics/laser.ts'
import { molten } from '../../../graphics/magma.ts'

test('New and swapped surfaces get texture coordinates without overwriting artwork', () => {
  const scene = new T.Scene()
  const prepare = surfaces(T, { base: 'steel', palette: { grass: [0x669787] } })
  const geometry = new T.BoxGeometry()
  geometry.deleteAttribute('uv')
  const first = new T.Mesh(geometry, new T.MeshStandardMaterial())
  scene.add(first)
  prepare(scene)
  const steel = first.material.map
  assert.ok(steel)
  assert.equal(first.geometry.attributes.uv.count, first.geometry.attributes.position.count)
  const next = new T.Mesh(geometry, new T.MeshStandardMaterial())
  scene.add(next)
  first.material = new T.MeshStandardMaterial({ color: 0x669787 })
  prepare(scene)
  assert.equal(next.material.map, steel)
  assert.equal(first.material.map?.name, 'grass')
  const art = new T.Texture()
  first.material.map = art
  prepare(scene)
  assert.equal(first.material.map, art)
})

test('Lava keeps its flow texture and laser sparks switch off with the beam', () => {
  const scene = new T.Scene()
  const material = new T.MeshStandardMaterial()
  molten(T, material)
  const map = material.map
  assert.ok(map)
  const beam = laser(T, 8, 0.12)
  scene.add(new T.Mesh(new T.PlaneGeometry(), material), beam)
  surfaces(T, { base: 'enamel', palette: {} })(scene)
  assert.equal(material.map, map)
  assert.ok(beam.children.some((part) => part instanceof T.Points))
  beam.visible = false
  scene.traverseVisible((part) => assert.ok(!(part instanceof T.Points)))
})
