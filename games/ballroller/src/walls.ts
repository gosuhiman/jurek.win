import * as THREE from 'three'
import type { Level } from './types.ts'
import { TILE, WALL_T, INVISIBLE_WALL_H, WALL_H, red, white } from './materials.ts'
export function buildWalls(lv: Level) {
  const blocks: { x: number; z: number; sx: number; sz: number; rot?: number; red: boolean }[] = []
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
    const N = 12 // z ilu klocków jest łuk
    const step = Math.PI / 2 / N
    const len = 2 * TILE * Math.sin(step / 2) + 0.1
    for (let i = 0; i < N; i++) {
      const a = (i + 0.5) * step
      const tx = -dirX * Math.sin(a) // kierunek wzdłuż łuku
      const tz = dirZ * Math.cos(a)
      blocks.push({
        x: ix + dirX * TILE * Math.cos(a),
        z: iz + dirZ * TILE * Math.sin(a),
        sx: len,
        sz: WALL_T,
        rot: Math.atan2(-tz, tx),
        red: i % 2 === 0,
      })
    }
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
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), b.rot || 0),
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
