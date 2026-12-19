import * as T from 'three'
import { oval, part } from './models.ts'
const fur = 0xf66b26,
  cream = 0xffecc8,
  boot = 0x512436,
  scarf = 0x00bfa7
const ear = new T.ConeGeometry(1, 1, 6).rotateY(Math.PI / 6)

function face() {
  const head = new T.Group()
  oval(head, fur, 0, 0, 0, 0.68, 0.56, 0.52, true)
  for (const s of [-1, 1]) {
    const outer = part(head, ear, boot, s * 0.43, 0.48, 0)
    outer.scale.set(0.32, 0.68, 0.31)
    outer.rotation.z = -s * 0.32
    const inner = part(head, ear, 0xff9865, s * 0.436, 0.49, 0.108)
    inner.scale.set(0.232, 0.5, 0.24)
    inner.rotation.z = outer.rotation.z
    oval(head, cream, s * 0.245, -0.183, 0.287, 0.367, 0.221, 0.199).rotation.z = s * 0.29
    oval(head, 0x231332, s * 0.245, 0.021, 0.474, 0.068, 0.095, 0.044)
    oval(head, 0xffffff, s * 0.245 - 0.014, 0.052, 0.511, 0.022, 0.024, 0.014)
    oval(head, 0xff9372, s * 0.373, -0.102, 0.444, 0.075, 0.038, 0.019)
  }
  oval(head, cream, 0, -0.302, 0.274, 0.235, 0.139, 0.158)
  oval(head, cream, 0, -0.177, 0.465, 0.212, 0.132, 0.117)
  oval(head, boot, 0, -0.123, 0.573, 0.082, 0.057, 0.044)
  return head
}

function brush() {
  const tail = new T.Group()
  // The two finishes meet on exactly the same ring.
  const rings = [
    [0, 0.08],
    [0.36, 0.18],
    [0.77, 0.35],
    [1.09, 0.31],
    [1.32, 0.22],
    [1.61, 0],
  ]
  const profile = rings.map(([height, radius]) => new T.Vector2(radius, height))
  for (const [color, points] of [
    [fur, profile.slice(0, 4)],
    [cream, profile.slice(3)],
  ] as const) {
    part(tail, new T.LatheGeometry([...points], 12), color, 0, 0, 0)
  }
  tail.position.set(0.13, -0.41, -0.29)
  return tail
}

export function fox() {
  const body = new T.Group(),
    head = face(),
    tail = brush()
  body.add(head, tail)
  head.position.y = 0.48
  oval(body, fur, 0, -0.25, 0, 0.485, 0.623, 0.414, true)
  oval(body, cream, 0, -0.325, 0.28, 0.327, 0.4, 0.19)
  for (const s of [-1, 1]) {
    oval(body, boot, s * 0.257, -0.77, 0.18, 0.234, 0.149, 0.297)
    oval(body, fur, s * 0.378, -0.29, 0.214, 0.137, 0.286, 0.148).rotation.z = s * 0.32
    oval(body, boot, s * 0.45, -0.5, 0.255, 0.128, 0.132, 0.142)
  }
  part(body, new T.TorusGeometry(0.441, 0.114, 8, 24), scarf, 0, 0.041, 0).rotation.x = Math.PI / 2
  oval(body, scarf, -0.421, -0.19, 0.334, 0.14, 0.344, 0.078).rotation.z = -0.49
  oval(body, 0xffc635, -0.292, 0.017, 0.452, 0.086, 0.084, 0.055)
  return { body, head, tail }
}
