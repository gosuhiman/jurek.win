import { barrier } from './finishes.ts'
import * as THREE from 'three'
import type { Level } from './types.ts'
import { TILE, WALL_T, INVISIBLE_WALL_H, WALL_H, red, white } from './materials.ts'
export function buildWalls(lv: Level) {
  const blocks: { x: number; z: number; sx: number; sz: number; red: boolean }[] = []
  // Ścianka z kolorowych klocków (czerwony, biały, czerwony...) od punktu A do punktu B
  function addWall(x1: number, z1: number, x2: number, z2: number) {
    const length = Math.hypot(x2 - x1, z2 - z1)
    const pieces = Math.round(length / 2)
    for (let i = 0; i < pieces; i++) {
      const t = (i + 0.5) / pieces
      const alongX = x1 !== x2
      blocks.push({
        x: x1 + (x2 - x1) * t,
        z: z1 + (z2 - z1) * t,
        sx: alongX ? length / pieces : WALL_T,
        sz: alongX ? WALL_T : length / pieces,
        red: i % 2 === 0,
      })
    }
    lv.walls.push(
      new THREE.Box3(
        new THREE.Vector3(Math.min(x1, x2) - WALL_T / 2, 0, Math.min(z1, z2) - WALL_T / 2),
        new THREE.Vector3(Math.max(x1, x2) + WALL_T / 2, INVISIBLE_WALL_H, Math.max(z1, z2) + WALL_T / 2),
      ),
    )
  }

  // Okrągła ścianka (ćwierć koła). (ix, iz) = wewnętrzny róg zakrętu,
  // dirX/dirZ = w którą stronę wygina się łuk
  function addArc(ix: number, iz: number, dirX: number, dirZ: number) {
    const inside = TILE - WALL_T / 2
    const outside = TILE + WALL_T / 2
    const profile = [
      new THREE.Vector2(inside, -1),
      new THREE.Vector2(inside, WALL_H - 0.09),
      new THREE.Vector2(inside + 0.09, WALL_H),
      new THREE.Vector2(outside - 0.09, WALL_H),
      new THREE.Vector2(outside, WALL_H - 0.09),
      new THREE.Vector2(outside, -1),
    ]
    const curve = new THREE.Mesh(new THREE.LatheGeometry(profile.reverse(), 48, 0, Math.PI / 2), barrier)
    curve.position.set(ix, 0, iz)
    curve.scale.set(dirX, 1, dirZ)
    curve.castShadow = curve.receiveShadow = true
    lv.group.add(curve)
    lv.arcs.push({ ix, iz, dirX, dirZ })
  }

  function render() {
    const group = lv.group
    // Klocki ścianek rysujemy jako "instancje" — komputer rysuje je wszystkie naraz, więc gra jest lekka
    const box = new THREE.BoxGeometry(1, 1, 1)
    const matrix = new THREE.Matrix4()
    for (const isRed of [true, false]) {
      const list = blocks.filter((b) => b.red === isRed)
      const mesh = new THREE.InstancedMesh(box, isRed ? red : white, list.length)
      list.forEach((b, i) => {
        // Ścianka sięga od planszy (y = -1) do swojej wysokości
        matrix.compose(
          new THREE.Vector3(b.x, (WALL_H - 1) / 2, b.z),
          new THREE.Quaternion(),
          new THREE.Vector3(b.sx, WALL_H + 1, b.sz),
        )
        mesh.setMatrixAt(i, matrix)
      })
      mesh.castShadow = true
      mesh.receiveShadow = true
      group.add(mesh)
    }
  }
  return { addWall, addArc, render }
}
