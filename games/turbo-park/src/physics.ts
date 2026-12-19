import * as C from 'cannon-es'
import * as T from 'three'
import { park, ramps, type Piece, towers } from './park.ts'
import { car, jets, paint } from './car.ts'
import { cars } from './garage.ts'
import { part } from './scene.ts'

const world = new C.World({ gravity: new C.Vec3(0, -24, 0), allowSleep: true })
world.broadphase = new C.SAPBroadphase(world)
;(world.solver as C.GSSolver).iterations = 10
world.defaultContactMaterial.friction = 0.42
world.defaultContactMaterial.restitution = 0.08
const chassisMaterial = new C.Material({ friction: 0, restitution: 0 })
world.defaultMaterial.friction = 0.45
function rigid(shape: C.Shape, x: number, y: number, z: number, mass = 0) {
  const body = new C.Body({ mass, shape, material: world.defaultMaterial, position: new C.Vec3(x, y, z) })
  world.addBody(body)
  return body
}
function box(w: number, h: number, d: number) {
  return new C.Box(new C.Vec3(w / 2, h / 2, d / 2))
}
rigid(box(480, 2, 480), 0, -1, 0)
for (const side of [-1, 1]) {
  rigid(box(1, 80, 480), side * 240, 0, 0)
  rigid(box(480, 80, 1), 0, 0, side * 240)
}
const chassis = rigid(box(2.4, 1.6, 4.4), 0, 0.8, 34, 850)
chassis.material = chassisMaterial
chassis.fixedRotation = true
chassis.allowSleep = false
chassis.updateMassProperties()
const parked = []
for (let i = -3; i <= 3; i++)
  for (const side of [-1, 1]) {
    const model = car.clone()
    const index = (i + 3 + (side + 1)) % cars.length
    const [, , color, w, h, d] = cars[index]
    model.scale.set(w, h, d)
    model.position.set(side * (i === 0 ? 10 : 43 + Math.abs(i) * 34), 0, i * 54 + 27)
    model.children.forEach((m, k) => {
      if (m instanceof T.Mesh && paint.some((panel) => panel === car.children[k]))
        m.material = new T.MeshStandardMaterial({ color })
      if (jets.some((jet) => jet === car.children[k])) m.visible = false
    })
    park.add(model)
    parked.push(rigid(box(2.7 * w, 1.75 * h, 4.5 * d), model.position.x, 0.875 * h, model.position.z))
  }
const vertices = [
  [-6.5, 0, 8],
  [6.5, 0, 8],
  [6.5, 0, -8],
  [-6.5, 0, -8],
  [-6.5, 4, -8],
  [6.5, 4, -8],
]
const faces = [
  [0, 1, 5, 4],
  [0, 3, 2, 1],
  [3, 4, 5, 2],
  [0, 4, 3],
  [1, 2, 5],
]
const wedge = new T.BufferGeometry()
wedge.setAttribute('position', new T.Float32BufferAttribute(vertices.flat(), 3))
wedge.setIndex([0, 1, 5, 0, 5, 4, 0, 3, 2, 0, 2, 1, 3, 4, 5, 3, 5, 2, 0, 4, 3, 1, 2, 5])
wedge.computeVertexNormals()
for (const ramp of ramps) {
  const body = rigid(
    new C.ConvexPolyhedron({ vertices: vertices.map((a) => new C.Vec3(...a)), faces }),
    ramp.position.x,
    0,
    ramp.position.z,
  )
  body.quaternion.setFromAxisAngle(new C.Vec3(0, 1, 0), ramp.rotation.y)
  body.aabbNeedsUpdate = true
  part(ramp, 0x06657a, 0, 0, 0, 1, 1, 1, true, wedge)
}
const pieces: (Piece & { body: C.Body })[] = []
for (const t of towers)
  for (const p of t.pieces) {
    const shape =
      t.kind === 0
        ? box(2.48, 2.48, 2.48)
        : t.kind === 1
          ? new C.Cylinder(1.24, 1.24, 2.48, 12)
          : new C.Sphere(1.24)
    const { x, y, z } = p.start
    p.body = rigid(shape, x, y, z, 32)
    p.body.sleepSpeedLimit = 0.35
    p.body.sleepTimeLimit = 0.55
    p.body.addEventListener('collide', (e: { body: C.Body; contact: C.ContactEquation }) => {
      if (e.body === chassis) for (const neighbor of t.pieces) neighbor.body?.wakeUp()
    })
    pieces.push({ ...p, body: p.body })
  }
export { pieces, chassis, box, rigid, world }
