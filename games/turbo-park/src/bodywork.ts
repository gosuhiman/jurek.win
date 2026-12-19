import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { part, yellow, dark } from './scene.ts'

// Each section describes the sill, shoulder and roof at one point along the car.
export function hull(stations: number[][]) {
  const positions: number[] = [],
    triangles: number[] = []
  for (const [z, y, w, top, roof] of stations) {
    const n = positions.length / 3
    const lip = Math.min(0.115, (top - y) * 0.25)
    positions.push(
      -w + 0.12,
      y,
      z,
      w - 0.12,
      y,
      z,
      w,
      y + lip,
      z,
      w,
      top - lip,
      z,
      roof - 0.075,
      top,
      z,
      -roof + 0.075,
      top,
      z,
      -w,
      top - lip,
      z,
      -w,
      y + lip,
      z,
    )
    if (n)
      for (let k = 0; k < 8; k++) {
        const a = n + k,
          b = n + ((k + 1) % 8)
        triangles.push(a - 8, b - 8, b, b, a, a - 8)
      }
  }
  const last = positions.length / 3 - 8
  for (let k = 1; k < 7; k++) triangles.push(0, k + 1, k, last, last + k, last + k + 1)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setIndex(triangles)
  const panels = g.toNonIndexed()
  panels.computeVertexNormals()
  return panels
}

export function fittings(car: T.Group) {
  function trim(
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: number,
    lit = false,
  ) {
    return part(car, color, x, y, z, 1, 1, 1, lit, new RoundedBoxGeometry(w, h, d, 2, r))
  }
  trim(dark, 0, 0.465, 2.163, 2.21, 0.34, 0.25, 0.1)
  trim(0x1c1730, 0, 0.863, 2.174, 2.065, 0.255, 0.105, 0.054)
  trim(0xff2441, 0, 0.935, 2.23, 1.93, 0.038, 0.03, 0.015, true)
  trim(0x39263d, 0, 0.69, 2.215, 0.81, 0.31, 0.06, 0.025)
  trim(yellow, 0, 1.107, 1.965, 2.27, 0.09, 0.38, 0.04)
  trim(dark, 0, 1.061, 2.118, 2.22, 0.04, 0.12, 0.02)
  trim(0xff4250, 0, 1.074, 2.188, 0.7, 0.04, 0.035, 0.01, true)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = side * (0.56 + 0.157 * i)
      trim(0xff123c, x, 0.842, 2.244, 0.113, 0.132, 0.048, 0.021, true).rotation.z = -side * 0.29
      part(car, 0xffccb7, x, 0.858, 2.269, 0.032, 0.088, 0.012, true).rotation.z = -side * 0.29
    }
    trim(0xffb526, side * 0.974, 0.854, 2.234, 0.076, 0.128, 0.045, 0.02, true)
    trim(dark, side * 0.77, 0.409, 2.251, 0.53, 0.28, 0.13, 0.07)
    trim(yellow, side * 1.185, 0.385, 0, 0.14, 0.165, 1.94, 0.04)
    trim(0x13182a, side * 1.22, 0.454, 0.62, 0.125, 0.25, 0.55, 0.06)
    trim(0xfff9cb, side * 0.31, 1.158, 1.965, 0.11, 0.015, 0.366, 0.005, true)
    for (const z of [-1.34, 1.34]) {
      const arch = new T.TorusGeometry(0.515, 0.067, 6, 24, Math.PI)
      part(car, yellow, side * 1.215, 0.47, z, 1, 1, 1, false, arch).rotation.y = Math.PI / 2
    }
  }
  for (let i = 0; i < 4; i++) {
    const t = (i + 1) / 5
    trim(0x182338, 0, 1.72 - 0.565 * t, 0.76 + 0.79 * t, 1.67 + 0.12 * t, 0.036, 0.093, 0.017).rotation.x =
      0.55
  }
}
const axles: T.Group[] = []
export function wheels(car: T.Group) {
  const tyre = new T.LatheGeometry(
    [
      [0.29, -0.18],
      [0.405, -0.18],
      [0.46, -0.12],
      [0.46, 0.12],
      [0.405, 0.18],
      [0.29, 0.18],
    ].map(([r, y]) => new T.Vector2(r, y)),
    24,
  )
  const rim = new T.TorusGeometry(0.288, 0.026, 6, 24)
  const hub = new T.CylinderGeometry(0.278, 0.278, 0.046, 20)
  for (const side of [-1, 1])
    for (const z of [-1.34, 1.34]) {
      const pivot = new T.Group()
      pivot.position.set(side * 1.16, 0.47, z)
      car.add(pivot)
      axles.push(pivot)
      part(pivot, 0x100e21, 0, 0, 0, 1, 1, 1, false, tyre).rotation.z = Math.PI / 2
      part(pivot, 0xffdf8d, side * 0.18, 0, 0, 1, 1, 1, false, rim).rotation.y = Math.PI / 2
      part(pivot, 0x242239, side * 0.15, 0, 0, 1, 1, 1, false, hub).rotation.z = Math.PI / 2
      for (let i = 0; i < 5; i++) {
        const a = (2 * Math.PI * i) / 5
        part(
          pivot,
          0xbcc3d4,
          side * 0.18,
          0.152 * Math.cos(a),
          0.152 * Math.sin(a),
          0.04,
          0.267,
          0.059,
        ).rotation.x = a + 0.18
      }
      part(pivot, 0xffae32, side * 0.2, 0, 0, 0.27, 1, 0.27, false, hub).rotation.z = Math.PI / 2
    }
}
export function roll(metres: number) {
  for (const axle of axles) axle.rotation.x -= metres / 0.46
}
