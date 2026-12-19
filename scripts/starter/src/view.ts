import * as T from 'three'
import { surfaces } from '../../../graphics/surfaces.ts'
import type { Round } from './game.ts'
import { burst } from './burst.ts'
import { island } from './island.ts'
import { star } from './star.ts'
import { nightSky } from './sky.ts'

function sunlight() {
  const sun = new T.DirectionalLight(0xffecc9, 2.38)
  sun.position.set(-4, 8, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -5, right: 5, bottom: -5, top: 5, near: 0.1, far: 23 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.022
  sun.shadow.bias = -0.0002
  return sun
}

export function createView() {
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 60)
  camera.position.z = 15
  const sky = nightSky(),
    sparkles = burst()
  const { land, head, tail, body } = island()
  const { target, halo } = star()
  const rim = new T.DirectionalLight(0xffb3aa, 2.1)
  rim.position.set(1, 3, -4)
  scene.add(
    sky.mesh,
    land,
    target,
    sparkles.cloud,
    sunlight(),
    rim,
    new T.HemisphereLight(0xfffaff, 0xc0adff, 1.66),
  )

  // Keep authored maps. Fill bare surfaces, including objects spawned later.
  const texture = surfaces(T, {
    base: 'enamel',
    palette: {
      cloth: [0x00bfa7, 0xf66b26, 0xffecc8, 0x512436],
      rock: [0x533961, 0x583d6c],
      grass: [0x095967, 0x118673, 0x34ae83, 0x64bf68, 0x359d70, 0x70c751, 0x40b872, 0x36855b],
      oak: [0x6f3844],
      steel: [0xff9832, 0xffdb40],
      glass: [0x231332, 0x391338],
    },
  })
  let width = 10,
    pixelSize = 12,
    elapsed = 0,
    bounce = 0
  function resize(w: number, h: number) {
    width = (10 * w) / h
    camera.left = -width / 2
    camera.right = width / 2
    camera.updateProjectionMatrix()
    sky.uniforms.aspect.value = w / h
    land.scale.setScalar(Math.min(1.36, width / 5.15))
    land.position.y = -2.8
    target.scale.setScalar(Math.min(0.89, width * 0.135))
    pixelSize = Math.max(9, Math.min(w, h) * 0.034)
    return Math.max(48, target.scale.x * h * 0.21)
  }

  function celebrate() {
    sparkles.fire(target.position)
    bounce = 1
  }

  function draw(round: Round, dt: number, reduced: boolean) {
    const { x, y } = round.target
    elapsed += dt
    bounce = Math.max(0, bounce - dt * 2)
    const t = reduced ? 0 : elapsed
    const sway = reduced ? 0 : Math.sin(t * 2.7)
    sky.uniforms.time.value = t
    target.visible = round.mode === 'playing'
    target.position.set((x - 0.5) * width, (0.5 - y) * 10 + 0.046 * sway, 1)
    target.rotation.set(0, 0.17 * sway, 0.074 * sway)
    halo.rotation.z = t * 0.36
    head.rotation.y = (x - 0.5) * 1.24
    head.rotation.x = (y - 0.55) * 0.56
    tail.rotation.z = -0.96 + 0.12 * sway
    body.position.y = reduced ? 0 : 0.26 * Math.sin(Math.PI * bounce)
    if (reduced) sparkles.cloud.visible = false
    sparkles.update(dt, pixelSize)
    texture(scene)
  }
  return { scene, camera, resize, draw, celebrate }
}
