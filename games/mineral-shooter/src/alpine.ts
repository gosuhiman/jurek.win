import * as T from 'three'

// Follow each rocky spur up to the same uneven snow line on both materials.
export function summit(seed: number, height: number) {
  const points: number[] = [],
    colors: number[] = [],
    uv: number[] = []
  const count = 16
  function ridge(k: number) {
    const a = (k * Math.PI * 2) / count
    const spread = 23 * (k % 2 ? 0.72 : 1) * (0.95 + 0.09 * Math.sin(seed + k * 17))
    const snow = 0.72 + 0.105 * Math.cos(k * 11 + seed * 3)
    return [0, 0.38 + 0.08 * Math.sin(k * 3 + seed), snow, 1].map((t, j) => {
      const r = spread * (1 - t) * (j === 1 ? 0.88 : 1)
      return new T.Vector3(r * Math.cos(a) + 5 * t * Math.sin(seed * 5), height * t, r * Math.sin(a))
    })
  }
  const ribs = Array.from({ length: count }, (_, i) => ridge(i))
  for (let i = 0; i < count; i++) {
    const a = ribs[i],
      b = ribs[(i + 1) % count]
    for (let j = 0; j < 3; j++) {
      const tint = new T.Color([0x483e86, 0x766bb7, 0xf1f6ff][j])
      const face = [a[j], a[j + 1], b[j]]
      if (j < 2) face.push(b[j], a[j + 1], b[j + 1])
      for (const p of face) {
        points.push(...p.toArray())
        colors.push(...tint.toArray())
        uv.push((p.x + p.z) / 18, p.y / 18)
      }
    }
  }
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mesh.computeVertexNormals()
  return new T.Mesh(mesh, new T.MeshLambertMaterial({ name: 'Stone', vertexColors: true }))
}
