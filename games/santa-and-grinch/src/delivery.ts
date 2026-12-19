import * as T from 'three'
import { deliveries, houses } from './town.ts'
import { sleigh } from './characters.ts'
import { gold, part, group, camera, renderer, $, scene } from './scene.ts'
import { round } from './round.ts'

function deliver(house: T.Group) {
  house.userData.sent = true
  const gift = group(0, 0, 0)
  part(gift, 0x00b782, 0, 0, 0, 0.72, 0.72, 0.72)
  part(gift, gold, 0, 0, 0, 0.17, 0.75, 0.75)
  part(gift, gold, 0, 0, 0, 0.75, 0.75, 0.17)
  const start = sleigh.position.clone()
  start.y += 1.4
  gift.position.copy(start)
  deliveries.push({ gift, start, house, t: 0 })
}
renderer.domElement.onpointerdown = (e) => {
  if (!['run', 'aim', 'fire'].includes(round.state)) return
  const ray = new T.Raycaster()
  ray.setFromCamera(
    new T.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2),
    camera,
  )
  const hit = ray.intersectObjects(
    houses.filter((h) => !h.userData.sent && h.getWorldPosition(new T.Vector3()).length() < 55),
    true,
  )[0]
  if (hit) deliver(hit.object.parent as T.Group)
}
function fly(dt: number) {
  for (const d of deliveries.slice()) {
    d.t = Math.min(1, d.t + dt * 2.7)
    const end = d.house.getWorldPosition(new T.Vector3())
    end.y = 1.5
    d.gift.position.lerpVectors(d.start, end, d.t)
    d.gift.position.y += 3 * Math.sin(d.t * Math.PI)
    d.gift.rotation.y += dt * 9
    if (d.t === 1) {
      scene.remove(d.gift)
      deliveries.splice(deliveries.indexOf(d), 1)
      $('strong').textContent = ++round.points + ' pkt'
      ;(d.house.children[0] as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>).material.color.setHex(0x129776)
    }
  }
}
export { fly }
