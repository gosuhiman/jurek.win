import * as T from 'three'
function builder() {
  const positions: number[] = [],
    colors: number[] = [],
    uv: number[] = []
  function face(a: T.Vector3, b: T.Vector3, c: T.Vector3, color: number) {
    const tint = new T.Color(color)
    for (const p of [a, b, c]) {
      positions.push(...p.toArray())
      colors.push(tint.r, tint.g, tint.b)
      uv.push(p.x + p.z, p.y)
    }
  }
  function shape() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    return g
  }
  return { face, shape }
}
export function mesa() {
  const { face, shape } = builder()
  const layers = [
    [0, 1, 0x642641],
    [0.26, 0.78, 0x963c51],
    [0.31, 0.68, 0x73335a],
    [0.55, 0.59, 0x8c3458],
    [0.59, 0.55, 0xd66a51],
    [0.65, 0.54, 0x904661],
    [0.68, 0.56, 0xff9658],
    [0.93, 0.48, 0x913350],
    [1, 0.42, 0xe3725d],
    [1.01, 0, 0xffb06a],
  ]
  let last: T.Vector3[] = []
  for (const [y, r, color] of layers) {
    const ring = Array.from({ length: 11 }, (_, i) => {
      const a = (2 * Math.PI * i) / 11
      const radius = r * (0.95 + 0.13 * Math.cos(5 * a) + 0.06 * Math.sin(3 * a))
      return new T.Vector3(radius * Math.sin(a), y + 0.022 * Math.sin(a * 3 + y) * r, radius * Math.cos(a))
    })
    if (last.length)
      for (let i = 0; i < 11; i++) {
        const j = (i + 1) % 11
        face(last[i], last[j], ring[i], color)
        if (r) face(last[j], ring[j], ring[i], color)
      }
    last = ring
  }
  return shape()
}

export function palm() {
  const { face, shape } = builder()
  function root(t: number) {
    return new T.Vector3(0.84 * t * t, 7 * t, 0.24 * Math.sin(t * 3))
  }
  function trunk(i: number, j: number) {
    const t = i / 13,
      a = (j * Math.PI) / 3
    return root(t).add(new T.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.28 - 0.15 * t))
  }
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 6; j++) {
      const color = i % 2 ? 0x402044 : 0x612a49
      face(trunk(i, j), trunk(i, j + 1), trunk(i + 1, j), color)
      face(trunk(i, j + 1), trunk(i + 1, j + 1), trunk(i + 1, j), color)
    }
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4
    function frond(t: number, side: number) {
      const len = (i % 2 ? 3.7 : 2.9) * t
      const width = Math.sin(Math.PI * t) * side * 0.48
      const y = t * (i % 2 ? 2.3 : 5) - t * t * 4.3 - Math.abs(width) * 0.61
      return root(1).add(
        new T.Vector3(len * Math.sin(a) + width * Math.cos(a), y, len * Math.cos(a) - width * Math.sin(a)),
      )
    }
    for (let j = 0; j < 8; j++) {
      const t = j / 8,
        u = (j + 1) / 8
      for (const side of [-1, 1]) {
        const mid = frond(t, 0),
          tip = frond(u, 0),
          blade = frond(u, side)
        const color = side > 0 ? 0x246574 : 0x133756
        face(mid, tip, blade, color)
        face(mid, blade, frond(t + 0.036, side * 0.77), color)
      }
    }
  }
  return shape()
}
