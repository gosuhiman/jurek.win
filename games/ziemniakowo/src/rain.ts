import * as T from 'three'

export function rain(scene: T.Scene) {
  const count = 750
  const geometry = new T.BufferGeometry()
  const vertices = new T.BufferAttribute(new Float32Array(count * 6), 3)
  geometry.setAttribute('position', vertices)
  const streaks = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({ color: 0xc2ecff, transparent: true, opacity: 0.66, depthWrite: false }),
  )
  streaks.name = 'Deszcz'
  streaks.frustumCulled = false
  scene.add(streaks)
  const seeds = Array.from({ length: count }, () => ({
    x: Math.random(),
    z: Math.random(),
    speed: 8 + Math.random() * 4,
    start: Math.random(),
  }))
  return (camera: T.OrthographicCamera, time: number, active: boolean) => {
    streaks.visible = active
    if (!active) return
    const height = camera.top * 2 + 5
    const width = camera.right * 2 + 4
    seeds.forEach((s, i) => {
      const y = height - ((s.start * height + time * s.speed) % height)
      const x = camera.position.x + (s.x - 0.5) * width + 0.13 * y
      const z = camera.position.z - 73.5 + s.z * (camera.top * 5 + 10) - 7
      vertices.setXYZ(i * 2, x, y, z)
      vertices.setXYZ(i * 2 + 1, x + 0.035, y + 0.27, z)
    })
    vertices.needsUpdate = true
  }
}
