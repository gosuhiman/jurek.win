import * as T from 'three'

function spottedCaps() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#ed4b31'
  ink.fillRect(0, 0, 128, 64)
  ink.fillStyle = '#fff2c2'
  for (let i = 0; i < 8; i++) {
    ink.beginPath()
    ink.ellipse(8 + 16 * i, 20 + (i % 2) * 22, 6, 8, 0, 0, 2 * Math.PI)
    ink.fill()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshStandardMaterial({ map, side: T.DoubleSide })
}
export function mushrooms(clearing: T.Group) {
  const cap = new T.SphereGeometry(0.24, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.53)
  const stalk = new T.CylinderGeometry(0.065, 0.105, 0.32, 10)
  const gills = new T.ConeGeometry(0.239, 0.081, 20)
  const collar = new T.TorusGeometry(0.078, 0.021, 6, 14)
  const spots = spottedCaps()
  const cream = new T.MeshStandardMaterial({ color: 0xffe5b3 })
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const group = new T.Group()
      const top = new T.Mesh(cap, spots)
      top.position.y = 0.29
      top.scale.y = 0.74
      const stem = new T.Mesh(stalk, cream)
      stem.position.y = 0.16
      const skirt = new T.Mesh(gills, cream)
      skirt.rotation.x = Math.PI
      skirt.position.y = 0.24
      const ring = new T.Mesh(collar, cream)
      ring.rotation.x = Math.PI / 2
      ring.position.y = 0.159
      group.add(top, stem, skirt, ring)
      group.position.set(side * (3.46 + i * 0.29), -0.32, 0.45 - (i % 2) * 0.34)
      group.rotation.z = side * (i - 1) * 0.23
      group.scale.setScalar(i === 1 ? 1.32 : 0.76)
      clearing.add(group)
    }
}

export function gold() {
  const mat = new T.MeshBasicMaterial({ color: 0xffc234 })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 stamp;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nstamp=normalMatrix*normal;',
      )
    shader.fragmentShader =
      'varying vec3 stamp;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
 float flash=pow(abs(dot(normalize(stamp),normalize(vec3(.44,.0,1.)))),12.);
 diffuseColor.rgb+=vec3(.2,.48,.85)*flash;
 `,
      )
  }
  return mat
}
