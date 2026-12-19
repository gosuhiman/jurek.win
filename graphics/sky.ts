import type * as Three from 'three'
import { pixels, size } from './patterns.ts'
const skies = new Map<number, Three.Texture>()
// Preserve each world's sky tint, with a bright horizon and layered cloud banks.
export function sky(T: typeof Three, tint: number) {
  const existing = skies.get(tint)
  if (existing) return existing
  const base = new T.Color(tint)
  const color = new T.Color(),
    white = new T.Color(0xffffff)
  const vapor = pixels('flame')
  const data = new Uint8Array(size * size * 4)
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) {
      const i = 4 * (row * size + col)
      const cloud = vapor[4 * (((row * 3) % size) * size + col)] / 255
      const haze = 0.05 + 0.22 * (1 - row / size) + 0.31 * T.MathUtils.smoothstep(cloud, 0.54, 0.73)
      color
        .copy(base)
        .multiplyScalar(0.69 + (0.19 * row) / size)
        .lerp(white, haze * (0.13 + 0.87 * base.b))
      data.set([color.r * 255, color.g * 255, color.b * 255, 255], i)
    }
  const map = new T.DataTexture(data, size, size)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  skies.set(tint, map)
  return map
}
