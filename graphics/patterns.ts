// Seamless, linear-space albedo tiles. No gameplay random numbers are consumed.
const tau = Math.PI * 2
const wave = (x: number) => Math.sin(tau * x)
const frac = (x: number) => x - Math.floor(x)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
function hash(x: number, y: number) {
  return frac(Math.sin(x * 127.1 + y * 311.7) * 43758.5453)
}
function noise(u: number, v: number, n: number) {
  const x = u * n,
    y = v * n,
    i = Math.floor(x),
    j = Math.floor(y)
  const f = frac(x),
    g = frac(y)
  const sample = (dx: number, dy: number) => hash((i + dx) % n, (j + dy) % n)
  return mix(mix(sample(0, 0), sample(1, 0), f), mix(sample(0, 1), sample(1, 1), f), g)
}
export type Finish =
  | 'oak'
  | 'steel'
  | 'rubber'
  | 'cloth'
  | 'glass'
  | 'enamel'
  | 'snow'
  | 'rock'
  | 'grass'
  | 'brick'
  | 'scale'
  | 'skin'
  | 'ice'
  | 'energy'
  | 'voxel'
  | 'spark'
  | 'crate'
  | 'drum'
  | 'beach'
  | 'turf'
  | 'flame'
export const size = 128
function shade(kind: Finish, u: number, v: number, grain: number, n: number) {
  const x = u * tau,
    y = v * tau
  const ripple = wave(u * 2 + v) + 0.55 * wave(3 * v - u)
  switch (kind) {
    case 'turf':
      return (
        0.57 +
        0.21 * n +
        0.12 * grain +
        0.11 * Number(frac(2 * u) < 0.5 !== frac(2 * v) < 0.5) +
        0.09 * Number(wave(30 * u + v) > 0.6)
      )
    case 'crate': {
      const a = Math.abs(u - 0.5),
        b = Math.abs(v - 0.5)
      const rim = Math.max(a, b)
      if (Math.hypot(a - 0.423, b - 0.423) < 0.03) return 0.32
      if (rim > 0.48 || Math.abs(rim - 0.38) < 0.014) return 0.24
      if (rim > 0.38 || Math.abs(a - b) < 0.068) return 0.86 + 0.12 * grain
      return 0.52 + 0.08 * wave(v * 7) + 0.09 * n
    }
    case 'drum': {
      const belt = Math.abs(v - 0.5)
      if (belt > 0.44 || Math.abs(belt - 0.23) < 0.035) return 0.36 + 0.11 * wave(4 * u)
      if (belt < 0.145) return frac(u * 14 + v * 3) < 0.43 ? 0.28 : 1
      return 0.81 + 0.09 * wave(4 * u) + 0.09 * grain
    }
    case 'beach':
      return 0.62 + 0.27 * Number(frac(u * 6) < 0.5) + 0.1 * n + 0.08 * wave(v * 5)
    case 'oak': {
      const rings = wave(v * 12 + 0.4 * ripple + 0.22 * n)
      const seam = frac(v * 4) < 0.035
      return seam ? 0.47 : 0.79 + 0.14 * rings + 0.1 * grain + 0.07 * wave(v * 30 + ripple)
    }
    case 'steel':
      return 0.79 + 0.12 * wave(u + v) + 0.1 * hash(0, Math.floor(v * 128)) + 0.065 * grain
    case 'rubber':
      return 0.62 + 0.15 * grain + 0.21 * Number(frac(12 * v + 2 * Math.abs(u - 0.5)) > 0.2)
    case 'cloth':
      return 0.79 + 0.09 * wave(24 * u) * wave(24 * v) + 0.12 * n + 0.055 * grain + 0.05 * wave(u * 6 + v * 6)
    case 'glass':
      return 0.56 + 0.2 * v + 0.13 * wave(u + v) + 0.32 * Number(frac(u - v * 0.42) < 0.18) + 0.05 * grain
    case 'enamel':
      return 0.82 + 0.11 * wave(v + 0.15 * Math.sin(x)) + 0.08 * grain + 0.035 * wave(4 * u - 2 * v)
    case 'snow':
      return 0.75 + 0.13 * n + 0.11 * grain + 0.12 * Number(grain > 0.95)
    case 'rock':
      return 0.56 + 0.34 * n + 0.14 * grain + 0.075 * Math.sin(y * 4 + n * 8)
    case 'grass':
      return 0.63 + 0.25 * n + 0.14 * grain + 0.12 * Number(wave(26 * u + 2 * v) > 0.7)
    case 'brick':
      return frac(8 * v) < 0.085 || frac(4 * u + 0.5 * Math.floor(8 * v)) < 0.045
        ? 0.5
        : 0.7 + 0.19 * n + 0.14 * grain
    case 'scale':
      return 0.68 + 0.2 * grain + 0.13 * wave(7 * v + 0.28 * wave(6 * u))
    case 'skin':
      return 0.86 + 0.085 * n + 0.07 * grain + 0.035 * wave(v)
    case 'ice':
      return (
        0.66 + 0.15 * n + 0.12 * grain + 0.15 * wave(u * 2 - v * 3) + 0.19 * Number(frac(u * 5 + v) < 0.045)
      )
    case 'energy':
      return 0.75 + 0.19 * wave(v * 5 + 0.18 * Math.sin(x)) + 0.13 * n
    case 'voxel':
      return 0.64 + 0.26 * hash(Math.floor(8 * u), Math.floor(8 * v)) + 0.11 * n
    case 'flame':
      return 0.12 + 0.62 * n + 0.26 * noise(u, v, 16)
    case 'spark':
      return 1
  }
}

export function pixels(kind: Finish) {
  const bytes = new Uint8Array(size * size * 4)
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) {
      const u = (col + 0.5) / size,
        v = (row + 0.5) / size
      const n = 0.67 * noise(u, v, 5) + 0.33 * noise(u, v, 12)
      const value = Math.round(255 * Math.min(1, shade(kind, u, v, hash(col, row), n)))
      const radius = Math.hypot(u - 0.5, v - 0.5) * 2
      const alpha = kind === 'spark' ? Math.round(255 * Math.max(0, 1 - radius ** 2) ** 2) : 255
      const i = 4 * (row * size + col)
      bytes[i] = bytes[i + 1] = bytes[i + 2] = value
      bytes[i + 3] = alpha
    }
  return bytes
}
