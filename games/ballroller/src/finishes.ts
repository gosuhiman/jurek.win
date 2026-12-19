import * as T from 'three'

function pattern(paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  paint(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export const barrier = new T.MeshStandardMaterial({
  map: pattern((ctx) => {
    for (let i = 0; i < 2; i++) {
      const x = i * 128
      ctx.fillStyle = i ? '#fff5dc' : '#ec2841'
      ctx.fillRect(x, 0, 128, 256)
      ctx.fillStyle = '#19273c'
      ctx.fillRect(x, 152, 128, 104)
      ctx.fillRect(x, 7, 128, 10)
      ctx.fillStyle = '#ffcb48'
      ctx.fillRect(x + 12, 9, 30, 5)
      ctx.fillRect(x + 86, 9, 30, 5)
      ctx.fillStyle = '#33162844'
      ctx.fillRect(x, 17, 2, 135)
      for (const dx of [10, 118])
        for (const y of [28, 141]) {
          ctx.fillStyle = '#49526a'
          ctx.beginPath()
          ctx.arc(x + dx, y, 3, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#eef8ff'
          ctx.fillRect(x + dx - 1, y - 2, 2, 2)
        }
    }
  }),
  side: T.DoubleSide,
})

barrier.map!.wrapS = T.RepeatWrapping
export const paving = pattern((ctx) => {
  ctx.fillStyle = '#41445a'
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = i % 2 ? '#14143533' : '#ffffff18'
    ctx.fillRect(Math.sin(i * 31.7) * 128 + 128, Math.cos(i * i * 0.57) * 128 + 128, 1, 1)
  }
  ctx.strokeStyle = '#252939'
  ctx.lineWidth = 2
  ctx.strokeRect(0, 0, 256, 256)
  for (const x of [6, 250])
    for (const y of [6, 250]) {
      ctx.fillStyle = '#9da6c1'
      ctx.fillRect(x - 2, y - 2, 4, 4)
    }
})

export function decorateBall(ball: T.Mesh<T.SphereGeometry, T.MeshStandardMaterial>) {
  ball.material.roughness = 0.23
  ball.material.metalness = 0.22
  ball.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
 outgoingLight+=rim*vec3(.18,.65,1.);
 #include <opaque_fragment>`,
    )
  }
  const band = new T.MeshStandardMaterial({ color: 0xffe994, metalness: 0.4, roughness: 0.27 })
  for (const y of [-0.08, 0.08]) {
    const ring = new T.Mesh(
      new T.TorusGeometry(Math.sqrt(ball.geometry.parameters.radius ** 2 - y * y), 0.018, 8, 48),
      band,
    )
    ring.rotation.x = Math.PI / 2
    ring.position.y = y
    ball.add(ring)
  }
  const hub = new T.Mesh(
    new T.CylinderGeometry(0.13, 0.13, 1.005, 24),
    new T.MeshStandardMaterial({ color: 0xf9fcff }),
  )
  ball.add(hub)
}
