import { barrier } from './finishes.ts'
import * as THREE from 'three'
import type { Level } from './types.ts'
import { TILE, WALL_T, INVISIBLE_WALL_H, WALL_H } from './materials.ts'
export function buildWalls(lv: Level) {
  const vertices: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const r = WALL_T / 2
  const side = [
    [-r, -1],
    [-r, 0.14],
    [-r + 0.035, 0.21],
    [-r + 0.035, WALL_H - 0.22],
    [-r, WALL_H - 0.16],
    [-r, WALL_H - 0.08],
    [-r + 0.08, WALL_H],
  ]
  const section = [
    ...side,
    ...side
      .slice()
      .reverse()
      .map(([x, y]) => [-x, y]),
  ]
  // Sweep one cross section along every straight and bend. Never cap a joint.
  function sample(x: number, z: number, nx: number, nz: number, u: number) {
    const stride = section.length
    section.forEach(([offset, y], j) => {
      const i = vertices.length / 3
      vertices.push(x + nx * offset, y, z + nz * offset)
      uv.push(u, (y + 1) / (WALL_H + 1))
      if (j && u > 0) {
        const faces = [i - stride - 1, i - 1, i, i, i - stride, i - stride - 1]
        indices.push(...faces)
      }
    })
  }
  const ends = new Map<string, { x: number; z: number; axis: number }>()
  function end(x: number, z: number, axis: number) {
    const key = x + ',' + z
    ends.set(key, { x, z, axis: (ends.get(key)?.axis ?? 0) | axis })
  }
  function addWall(x1: number, z1: number, x2: number, z2: number) {
    const length = Math.hypot(x2 - x1, z2 - z1)
    const nx = (z1 - z2) / length,
      nz = (x2 - x1) / length
    end(x1, z1, nx ? 1 : 2)
    end(x2, z2, nx ? 1 : 2)
    sample(x1, z1, nx, nz, 0)
    sample(x2, z2, nx, nz, length / 4)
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
    for (let i = 0; i <= 48; i++) {
      const a = (i * Math.PI) / 96
      const nx = dirX * Math.cos(a),
        nz = dirZ * Math.sin(a)
      sample(ix + nx * TILE, iz + nz * TILE, nx, nz, i / 16)
    }
    lv.arcs.push({ ix, iz, dirX, dirZ })
  }

  function render() {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    const rail = new THREE.Mesh(geometry, barrier)
    rail.castShadow = rail.receiveShadow = true
    lv.group.add(rail)
    const corners = [...ends.values()].filter((e) => e.axis === 3)
    if (!corners.length) return
    const posts = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.41, 0.44, WALL_H + 1.09, 12),
      new THREE.MeshStandardMaterial({ name: 'Metal', color: 0x364059 }),
      corners.length,
    )
    corners.forEach(({ x, z }, i) =>
      posts.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, (WALL_H - 0.91) / 2, z)),
    )
    posts.castShadow = true
    lv.group.add(posts)
  }
  return { addWall, addArc, render }
}
