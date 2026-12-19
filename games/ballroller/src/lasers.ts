import * as THREE from 'three'
import type { Level } from './types.ts'
import { LASER_CYCLE, beamMaterial, LASER_Y, TALL_HEIGHTS } from './materials.ts'
export function addLaser(lv: Level, r: number, from: THREE.Vector3, to: THREE.Vector3, tall: boolean) {
  const group = lv.group
  const emitterMaterial = new THREE.MeshStandardMaterial({
    color: 0x550000,
    emissive: 0xff0000,
    emissiveIntensity: tall ? 2 : 0.2,
  })
  const heights = tall ? TALL_HEIGHTS : [LASER_Y]
  const beams = []
  const lines = []
  for (const y of heights) {
    const a = from.clone().setY(y)
    const b = to.clone().setY(y)
    // Kulka, która strzela (przy ściance)
    const emitter = new THREE.Mesh(new THREE.SphereGeometry(tall ? 0.3 : 0.5, 16, 16), emitterMaterial)
    emitter.position.copy(a)
    group.add(emitter)
    // Promień lasera
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, a.distanceTo(b), 8), beamMaterial)
    beam.position.copy(a).lerp(b, 0.5)
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    group.add(beam)
    beams.push(beam)
    lines.push(new THREE.Line3(a, b))
  }
  lv.lasers.push({
    row: r,
    tall,
    active: true,
    beams,
    lines,
    emitterMaterial,
    delay: (lv.lasers.length * 1.3) % LASER_CYCLE,
  })
}
