import * as T from 'three'

// Reuse one burst and animate from the exact position of the catch.
export function burst() {
  const count = 32
  const points = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const colors = new T.BufferAttribute(new Float32Array(count * 3), 3)
  for (let i = 0; i < count; i++) {
    const tint = new T.Color([0xffcf35, 0xfff8d3, 0x89ffff][i % 3])
    colors.setXYZ(i, tint.r, tint.g, tint.b)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', points)
  geometry.setAttribute('color', colors)
  const material = new T.PointsMaterial({ vertexColors: true, transparent: true, depthWrite: false })
  const cloud = new T.Points(geometry, material)
  cloud.frustumCulled = false
  cloud.visible = false
  let age = 1
  function fire(at: T.Vector3) {
    cloud.position.copy(at)
    cloud.visible = true
    age = 0
  }
  function update(dt: number, pixelSize: number) {
    if (!cloud.visible) return
    age = Math.min(1, age + dt / 0.6)
    material.opacity = 1 - age * age
    material.size = pixelSize * (1 - 0.65 * age)
    for (let i = 0; i < count; i++) {
      const a = i * 2.4,
        r = (0.53 + (i % 7) * 0.21) * Math.sqrt(age)
      points.setXYZ(i, r * Math.cos(a), r * Math.sin(a) - age * age * 0.54, 0.4)
    }
    points.needsUpdate = true
    cloud.visible = age < 1
  }
  return { cloud, fire, update }
}
