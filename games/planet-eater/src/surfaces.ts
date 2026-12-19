import { seconds } from '../../../graphics/particles.ts'
import * as T from 'three'
function relief(x: number, y: number, z: number) {
  let value = 0
  for (let f = 3; f <= 48; f *= 2) {
    value += ((Math.sin(f * x + 1.8 * Math.sin(f * z)) + Math.cos(f * y + Math.sin(f * x - z))) * 3) / f
  }
  return value
}
export function planet(type: number, color: number) {
  const width = 256,
    height = 128
  const cloud = new T.Color(0xffffff),
    cream = new T.Color(0xfff2d8),
    fire = new T.Color(0xff4816)
  const gas = [3, 5, 6, 7, 8].includes(type)
  const pixels = new Uint8Array(width * height * 4)
  const base = new T.Color(color),
    violet = new T.Color(0x482269)
  const paint = new T.Color()
  for (let row = 0; row < height; row++) {
    const lat = Math.PI * ((row + 0.5) / height - 0.5)
    const y = Math.sin(lat),
      radius = Math.cos(lat)
    for (let col = 0; col < width; col++) {
      const lon = (2 * Math.PI * col) / width
      const x = radius * Math.cos(lon),
        z = radius * Math.sin(lon)
      const n = relief(x, y, z)
      paint.copy(base)
      if (type === 4) {
        if (n > 0.22) paint.set(n > 0.44 ? 0x48bf73 : 0xecd889)
        if (Math.abs(y) > 0.88 + 0.045 * n) paint.set(0xddffff)
        if (relief(z * 2, y * 4, x) > 1.65) paint.lerp(cloud, 0.67)
      } else if (gas) {
        const bands = Math.sin(38 * y + n * 1.7) + 0.33 * Math.sin(130 * y + n * 3)
        paint.lerp(cream, 0.24 + 0.19 * bands).multiplyScalar(0.92 + 0.19 * bands)
        if (type === 8 && (x - 0.3) ** 2 + 5 * (y + 0.23) ** 2 < 0.062 && z > 0) paint.set(0xcf5534)
      } else if (type === 10) paint.lerp(fire, 0.5 + 0.45 * Math.sin(n * 5))
      else if (type === 9) paint.lerp(violet, 0.17 * (1 + Math.sin(n * 5 + 10 * y)))
      else paint.multiplyScalar(0.78 + 0.18 * n + 0.09 * Math.sin(n * 11))
      const hex = paint.getHex()
      pixels.set([hex >> 16, (hex >> 8) & 255, hex & 255, 255], (row * width + col) * 4)
    }
  }
  const map = new T.DataTexture(pixels, width, height)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  if (type >= 9) {
    const glow = new T.MeshBasicMaterial({ map })
    glow.onBeforeCompile = (shader) => {
      shader.uniforms.seconds = seconds
      shader.fragmentShader =
        'uniform float seconds;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
      vec2 flow=vec2(.035*seconds,.022*sin(seconds+vMapUv.x*12.566));
      vec3 swirl=texture2D(map,vMapUv+flow).rgb;
      diffuseColor.rgb=mix(texture2D(map,vMapUv).rgb,swirl,.48+.32*cos(seconds+vMapUv.y*16.));
      `,
        )
    }
    return glow
  }
  const material = new T.MeshStandardMaterial({ map, roughness: 0.78 })
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 float atmosphere=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 outgoingLight+=atmosphere*(diffuseColor.rgb+vec3(.11,.29,.45));
 #include <opaque_fragment>`,
    )
  }
  return material
}
